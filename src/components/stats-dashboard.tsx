"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ICON_BY_SLUG, STYLES, STYLE_LABEL } from "@/lib/icons";
import { EVENTS, type StatEvent } from "@/lib/stats-events";
import type { StatsSummary } from "@/lib/stats-server";

const POLL_MS = 15_000;
const fmt = (n: number) => n.toLocaleString("en-US");
const dayLabel = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Private usage dashboard. Numbers refresh in place every 15 seconds while the tab is visible. */
export function StatsDashboard() {
  const [data, setData] = useState<StatsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const busy = useRef(false);

  // State is only set once the request settles (never synchronously), so this is safe to call from an effect.
  const load = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    fetch("/api/stats", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `The stats API answered ${res.status}.`);
        return (await res.json()) as StatsSummary;
      })
      .then((summary) => {
        setData(summary);
        setError(null);
        setUpdatedAt(Date.now());
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn’t load the stats."))
      .finally(() => {
        busy.current = false;
      });
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(() => !document.hidden && load(), POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const onVisible = () => !document.hidden && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const ago = updatedAt ? Math.max(0, Math.round((now - updatedAt) / 1000)) : null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-fg-muted">Private</p>
          <h1 className="mt-1 text-[32px] font-semibold tracking-[-0.03em]">Stats</h1>
          <p className="mt-1 text-[14px] text-fg-muted">
            What people do with the icons. Anonymous counts only; page views are in Vercel Analytics.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[12px] text-fg-muted">
          {data && (
            <span className="rounded-full border border-line px-2 py-0.5 font-medium" title="Vercel environment these numbers belong to">
              {data.env}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5" aria-live="polite">
            <span aria-hidden className={`size-2 rounded-full ${error ? "bg-fg-subtle" : "bg-fg"}`} />
            {error ? "Offline" : "Live"}
            {ago !== null && <span className="text-fg-subtle">· updated {ago < 2 ? "just now" : `${ago}s ago`}</span>}
          </span>
          <button
            type="button"
            onClick={load}
            className="inline-flex h-8 items-center rounded-lg border border-line px-3 font-medium text-fg hover:border-line-strong"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-line bg-surface p-4 text-[14px]">
          {error} The numbers below are from the last successful update.
        </p>
      )}
      {data && !data.connected && (
        <p className="mt-6 rounded-xl border border-line bg-surface p-4 text-[14px]">
          Upstash isn’t connected for this environment, so nothing is being counted here yet.
        </p>
      )}

      {!data ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-3" aria-busy>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <Dashboard data={data} />
      )}
    </div>
  );
}

function Dashboard({ data }: { data: StatsSummary }) {
  const t = data.totals;
  const styleTotal = STYLES.reduce((s, k) => s + (data.styles[k] ?? 0), 0);
  const allTotal = data.downloadAll.white + data.downloadAll.black;
  return (
    <>
      <section aria-label="Totals" className="mt-8 grid gap-4 sm:grid-cols-3">
        <Kpi label="Today" value={t.today.all} />
        <Kpi label="Last 7 days" value={t.week.all} />
        <Kpi label="Last 30 days" value={t.month.all} />
      </section>
      <p className="mt-2 text-[12px] text-fg-subtle">Copies, downloads and bundle actions. Days follow Asia/Jakarta time.</p>

      <Panel title="Actions per day" note="Last 30 days">
        <DailyChart days={data.days} />
      </Panel>

      <Panel title="By action">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-line text-left text-fg-muted">
              <th className="py-2 font-medium">Action</th>
              <th className="py-2 text-right font-medium">Today</th>
              <th className="py-2 text-right font-medium">7 days</th>
              <th className="py-2 text-right font-medium">30 days</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(EVENTS) as StatEvent[]).map((e) => (
              <tr key={e} className="border-b border-line last:border-0">
                <td className="py-2">{EVENTS[e]}</td>
                <td className="py-2 text-right tabular-nums">{fmt(t.today[e] ?? 0)}</td>
                <td className="py-2 text-right tabular-nums">{fmt(t.week[e] ?? 0)}</td>
                <td className="py-2 text-right tabular-nums">{fmt(t.month[e] ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <div className="grid gap-x-8 lg:grid-cols-2">
        <Panel title="Top icons" note="All time · copies, downloads, bundle adds">
          {data.topIcons.length === 0 ? (
            <Empty>No icon actions yet.</Empty>
          ) : (
            <ol className="divide-y divide-line">
              {data.topIcons.map((i, n) => (
                <li key={i.slug} className="flex items-center gap-3 py-2 text-[13px]">
                  <span className="w-5 text-right tabular-nums text-fg-subtle">{n + 1}</span>
                  <span
                    aria-hidden
                    className="size-5 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
                    style={{ maskImage: `url(/svg/stroke/${i.slug}.svg)` }}
                  />
                  <Link href={`/icons/${i.slug}`} className="flex-1 truncate hover:underline">
                    {ICON_BY_SLUG.get(i.slug)?.name ?? i.slug}
                  </Link>
                  <span className="tabular-nums">{fmt(i.count)}</span>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title="Searches with no results" note="All time · ideas for new icons">
          {data.misses.length === 0 ? (
            <Empty>No missed searches yet.</Empty>
          ) : (
            <ol className="divide-y divide-line">
              {data.misses.map((m) => (
                <li key={m.query} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                  <span className="truncate font-mono text-[12px]">{m.query}</span>
                  <span className="tabular-nums">{fmt(m.count)}</span>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title="Styles" note="All time · icon actions">
          <Shares
            total={styleTotal}
            rows={STYLES.map((s) => ({ label: STYLE_LABEL[s], value: data.styles[s] ?? 0 }))}
          />
        </Panel>

        <Panel title="Downloads" note="All time">
          <Shares
            total={allTotal}
            rows={[
              { label: "Download all · Black", value: data.downloadAll.black },
              { label: "Download all · White", value: data.downloadAll.white },
            ]}
          />
          <p className="mt-4 text-[13px] text-fg-muted">
            Bundle ZIPs: <span className="tabular-nums text-fg">{fmt(data.bundles.count)}</span>
            {data.bundles.count > 0 && (
              <>
                {" "}
                · {fmt(Math.round((data.bundles.icons / data.bundles.count) * 10) / 10)} icons on average
              </>
            )}
          </p>
        </Panel>
      </div>
    </>
  );
}

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-[13px] text-fg-muted">{label}</p>
      <p className="mt-1 text-[28px] font-semibold tabular-nums tracking-[-0.02em]">{fmt(value)}</p>
    </div>
  );
}

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10" aria-label={title}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[16px] font-semibold">{title}</h2>
        {note && <p className="text-[12px] text-fg-subtle">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[13px] text-fg-muted">{children}</p>;
}

/** Horizontal share bars: one hue, value labels in text color. */
function Shares({ rows, total }: { rows: { label: string; value: number }[]; total: number }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const pct = total ? Math.round((r.value / total) * 100) : 0;
        return (
          <li key={r.label} className="text-[13px]">
            <div className="flex justify-between">
              <span>{r.label}</span>
              <span className="tabular-nums text-fg-muted">
                {fmt(r.value)}
                {total > 0 && ` · ${pct}%`}
              </span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full bg-fg" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** 30 bars, one per day, with a tooltip on hover or focus. */
function DailyChart({ days }: { days: StatsSummary["days"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const tip = useRef<HTMLDivElement>(null);
  const max = Math.max(1, ...days.map((d) => d.total));
  const W = 900;
  const H = 180;
  const L = 36; // left gutter for the value labels
  const T = 8; // top room so the highest label isn't cut off
  const slot = (W - L) / days.length;
  const bar = slot - 2; // 2px gap between bars

  // Centered over its bar, but slid inward near the chart's ends so it never runs off the card or the screen.
  useLayoutEffect(() => {
    const el = tip.current;
    const box = el?.parentElement;
    if (!el || !box || hover === null) return;
    const bw = box.clientWidth;
    const center = ((L + (hover + 0.5) * slot) / W) * bw;
    el.style.left = `${Math.max(0, Math.min(center - el.offsetWidth / 2, bw - el.offsetWidth))}px`;
  });
  const ticks = [0, Math.ceil(max / 2), max];
  const active = hover !== null ? days[hover] : null;
  return (
    <div className="relative">
      <svg viewBox={`0 ${-T} ${W} ${H + 20 + T}`} className="w-full" role="img" aria-label={`Actions per day over the last 30 days, up to ${fmt(max)} a day`}>
        {ticks.map((t) => {
          const y = H - (t / max) * H;
          return (
            <g key={t}>
              <line x1={L} x2={W} y1={y} y2={y} stroke="var(--line)" strokeWidth={1} />
              <text x={L - 6} y={y + 4} textAnchor="end" fontSize={11} fill="var(--fg-subtle)">
                {fmt(t)}
              </text>
            </g>
          );
        })}
        {days.map((d, i) => {
          const h = (d.total / max) * H;
          const x = L + i * slot + 1;
          return (
            <g key={d.day}>
              {h > 0 && (
                <path
                  d={`M${x} ${H}V${H - h + Math.min(4, h)}q0 -${Math.min(4, h)} ${Math.min(4, bar / 2)} -${Math.min(4, h)}h${bar - 2 * Math.min(4, bar / 2)}q${Math.min(4, bar / 2)} 0 ${Math.min(4, bar / 2)} ${Math.min(4, h)}V${H}z`}
                  fill="var(--fg)"
                  opacity={hover === null || hover === i ? 1 : 0.35}
                />
              )}
              {/* Hit target: the whole column, taller than the bar. */}
              <rect
                x={L + i * slot}
                y={0}
                width={slot}
                height={H}
                fill="transparent"
                tabIndex={0}
                aria-label={`${dayLabel(d.day)}: ${fmt(d.total)} actions`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              />
              {(i === days.length - 1 || (i % 7 === 0 && i < days.length - 4)) && (
                <text x={x + bar / 2} y={H + 15} textAnchor="middle" fontSize={11} fill="var(--fg-subtle)">
                  {dayLabel(d.day)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {active && hover !== null && (
        <div
          role="tooltip"
          ref={tip}
          className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1.5 text-[12px] text-bg shadow-sm"
        >
          <p className="font-semibold">{dayLabel(active.day)}</p>
          <p className="tabular-nums">{fmt(active.total)} actions</p>
          {(Object.keys(EVENTS) as StatEvent[])
            .filter((e) => e !== "search_miss" && active.byEvent[e])
            .map((e) => (
              <p key={e} className="tabular-nums opacity-80">
                {EVENTS[e]}: {fmt(active.byEvent[e]!)}
              </p>
            ))}
        </div>
      )}
    </div>
  );
}
