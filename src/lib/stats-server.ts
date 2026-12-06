import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { EVENTS, ICON_EVENTS, statDay, type StatEvent, type TrackPayload } from "./stats-events";
import type { IconStyle } from "./icons";

/**
 * Counters in Upstash Redis. The database (`lite-designsystem`) is shared with other projects, so every key starts
 * with this project's name, then the Vercel environment, so testing on a preview never mixes with production
 * numbers:
 *   liteicons:<env>:daily    hash   "<day>|<event>" -> count (and "<day>|bundle_icons")
 *   liteicons:<env>:icons    zset   slug -> icon actions
 *   liteicons:<env>:styles   hash   style -> icon actions
 *   liteicons:<env>:all      hash   white|black -> Download all clicks
 *   liteicons:<env>:misses   zset   query -> searches with no results (top 1,000 kept)
 *   liteicons:<env>:rl:*     short-lived rate-limit counters (hashed IP, 2 minutes)
 */
let client: Redis | null | undefined;

/** Tests swap in an in-memory stand-in. */
export function setRedisForTests(r: Redis | null | undefined) {
  client = r;
}

export function redis() {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

export const statsEnv = () => process.env.VERCEL_ENV || "local";
export const KEY_PREFIX = "liteicons";
const ns = () => `${KEY_PREFIX}:${statsEnv()}:`;

export const RATE_LIMIT = 60; // events per minute per visitor

/** Counts one event. Returns false when the visitor is over the rate limit. */
export async function recordEvent(p: TrackPayload, ip: string, now = new Date()) {
  const r = redis();
  if (!r) return true;
  const key = ns();
  // The IP is only used here, hashed with the day, to stop floods. The key expires after two minutes.
  const visitor = createHash("sha256").update(`${ip}|${statDay(now)}`).digest("hex").slice(0, 16);
  const rl = `${key}rl:${visitor}:${Math.floor(now.getTime() / 60000)}`;
  const [count] = (await r.pipeline().incr(rl).expire(rl, 120).exec()) as [number, number];
  if (count > RATE_LIMIT) return false;

  const day = statDay(now);
  const tx = r.pipeline().hincrby(`${key}daily`, `${day}|${p.e}`, 1);
  if (ICON_EVENTS.includes(p.e)) {
    tx.zincrby(`${key}icons`, 1, p.slug!).hincrby(`${key}styles`, p.style!, 1);
  } else if (p.e === "download_all") {
    tx.hincrby(`${key}all`, p.v!, 1);
  } else if (p.e === "bundle_download") {
    tx.hincrby(`${key}daily`, `${day}|bundle_icons`, p.n!);
  } else if (p.e === "search_miss") {
    tx.zincrby(`${key}misses`, 1, p.q!);
    if (Math.random() < 0.02) tx.zremrangebyrank(`${key}misses`, 0, -1001);
  }
  await tx.exec();
  return true;
}

export type StatsSummary = {
  connected: boolean;
  env: string;
  generatedAt: string;
  days: { day: string; total: number; byEvent: Partial<Record<StatEvent, number>> }[];
  totals: Record<"today" | "week" | "month", Partial<Record<StatEvent, number>> & { all: number }>;
  topIcons: { slug: string; count: number }[];
  styles: Partial<Record<IconStyle, number>>;
  downloadAll: { white: number; black: number };
  bundles: { count: number; icons: number };
  misses: { query: string; count: number }[];
};

const pairs = (flat: unknown): [string, number][] => {
  const a = (flat as (string | number)[] | null) ?? [];
  const out: [string, number][] = [];
  for (let i = 0; i < a.length; i += 2) out.push([String(a[i]), Number(a[i + 1])]);
  return out;
};

export async function readSummary(now = new Date()): Promise<StatsSummary> {
  const days = Array.from({ length: 30 }, (_, i) => statDay(new Date(now.getTime() - (29 - i) * 86400000)));
  const empty: StatsSummary = {
    connected: false,
    env: statsEnv(),
    generatedAt: now.toISOString(),
    days: days.map((day) => ({ day, total: 0, byEvent: {} })),
    totals: { today: { all: 0 }, week: { all: 0 }, month: { all: 0 } },
    topIcons: [],
    styles: {},
    downloadAll: { white: 0, black: 0 },
    bundles: { count: 0, icons: 0 },
    misses: [],
  };
  const r = redis();
  if (!r) return empty;
  const key = ns();
  const [daily, icons, styles, all, misses] = (await r
    .pipeline()
    .hgetall(`${key}daily`)
    .zrange(`${key}icons`, 0, 19, { rev: true, withScores: true })
    .hgetall(`${key}styles`)
    .hgetall(`${key}all`)
    .zrange(`${key}misses`, 0, 19, { rev: true, withScores: true })
    .exec()) as [Record<string, number> | null, unknown, Record<string, number> | null, Record<string, number> | null, unknown];

  const summary: StatsSummary = { ...empty, connected: true };
  const index = new Map(days.map((d, i) => [d, i]));
  for (const [field, value] of Object.entries(daily ?? {})) {
    const [day, name] = field.split("|");
    const i = index.get(day);
    const n = Number(value);
    if (name === "bundle_icons") {
      summary.bundles.icons += n;
      continue;
    }
    if (!(name in EVENTS)) continue;
    const ev = name as StatEvent;
    if (ev === "bundle_download") summary.bundles.count += n;
    if (i === undefined) continue;
    const row = summary.days[i];
    row.byEvent[ev] = (row.byEvent[ev] ?? 0) + n;
    if (ev !== "search_miss") row.total += n;
    const periods: ("today" | "week" | "month")[] = ["month"];
    if (i >= 23) periods.push("week");
    if (i === 29) periods.push("today");
    for (const p of periods) {
      summary.totals[p][ev] = (summary.totals[p][ev] ?? 0) + n;
      if (ev !== "search_miss") summary.totals[p].all += n;
    }
  }
  summary.topIcons = pairs(icons).map(([slug, count]) => ({ slug, count }));
  summary.styles = Object.fromEntries(Object.entries(styles ?? {}).map(([k, v]) => [k, Number(v)]));
  summary.downloadAll = { white: Number(all?.white ?? 0), black: Number(all?.black ?? 0) };
  summary.misses = pairs(misses).map(([query, count]) => ({ query, count }));
  return summary;
}
