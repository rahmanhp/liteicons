import { afterEach, describe, expect, it } from "vitest";
import { checkStatsAuth } from "../../src/lib/stats-auth";
import { normalizeQuery, parsePayload, statDay } from "../../src/lib/stats-events";
import { RATE_LIMIT, readSummary, recordEvent, setRedisForTests } from "../../src/lib/stats-server";

/** Just enough of the Upstash client for the stats code: hashes, sorted sets, counters, pipelines. */
class FakeRedis {
  hashes = new Map<string, Map<string, number>>();
  zsets = new Map<string, Map<string, number>>();
  counters = new Map<string, number>();
  pipeline() {
    const ops: (() => unknown)[] = [];
    const p = {
      incr: (k: string) => (ops.push(() => this.counters.set(k, (this.counters.get(k) ?? 0) + 1).get(k)), p),
      expire: () => (ops.push(() => 1), p),
      hincrby: (k: string, f: string, n: number) => (ops.push(() => this.h(k).set(f, (this.h(k).get(f) ?? 0) + n).get(f)), p),
      zincrby: (k: string, n: number, m: string) => (ops.push(() => this.z(k).set(m, (this.z(k).get(m) ?? 0) + n).get(m)), p),
      zremrangebyrank: () => (ops.push(() => 0), p),
      hgetall: (k: string) => (ops.push(() => (this.hashes.has(k) ? Object.fromEntries(this.h(k)) : null)), p),
      zrange: (k: string, start: number, stop: number) =>
        (ops.push(() =>
          [...this.z(k).entries()].sort((a, b) => b[1] - a[1]).slice(start, stop + 1).flatMap(([m, s]) => [m, s]),
        ),
        p),
      exec: async () => ops.map((op) => op()),
    };
    return p;
  }
  private h(k: string) {
    if (!this.hashes.has(k)) this.hashes.set(k, new Map());
    return this.hashes.get(k)!;
  }
  private z(k: string) {
    if (!this.zsets.has(k)) this.zsets.set(k, new Map());
    return this.zsets.get(k)!;
  }
}

afterEach(() => setRedisForTests(undefined));

describe("stats events", () => {
  it("accepts only known events with valid data", () => {
    expect(parsePayload({ e: "copy_svg", slug: "heart", style: "solid" })).toEqual({ e: "copy_svg", slug: "heart", style: "solid" });
    expect(parsePayload({ e: "copy_svg", slug: "nope", style: "solid" })).toBeNull();
    expect(parsePayload({ e: "copy_svg", slug: "heart", style: "bold" })).toBeNull();
    expect(parsePayload({ e: "hack", slug: "heart" })).toBeNull();
    expect(parsePayload({ e: "download_all", v: "white" })).toEqual({ e: "download_all", v: "white" });
    expect(parsePayload({ e: "download_all", v: "red" })).toBeNull();
    expect(parsePayload({ e: "bundle_download", n: 3 })).toEqual({ e: "bundle_download", n: 3 });
    expect(parsePayload({ e: "bundle_download", n: 9999 })).toBeNull();
    expect(parsePayload({ e: "search_miss", q: "  WhatsApp   Logo " })).toEqual({ e: "search_miss", q: "whatsapp logo" });
    expect(parsePayload({ e: "search_miss", q: "a" })).toBeNull();
    expect(parsePayload(null)).toBeNull();
  });

  it("keeps search words short and lowercase", () => {
    expect(normalizeQuery("A".repeat(80))).toHaveLength(40);
  });

  it("counts days in Asia/Jakarta time", () => {
    expect(statDay(new Date("2026-11-30T18:00:00Z"))).toBe("2026-12-01");
    expect(statDay(new Date("2026-11-30T16:00:00Z"))).toBe("2026-11-30");
  });
});

describe("stats auth", () => {
  const basic = (pw: string) => `Basic ${btoa(`me:${pw}`)}`;
  it("needs the password, and hides the page without one", () => {
    expect(checkStatsAuth(basic("secret"), "secret")).toBe("ok");
    expect(checkStatsAuth(basic("wrong"), "secret")).toBe("unauthorized");
    expect(checkStatsAuth(null, "secret")).toBe("unauthorized");
    expect(checkStatsAuth("Basic !!!", "secret")).toBe("unauthorized");
    expect(checkStatsAuth(basic("secret"), undefined)).toBe("disabled");
  });
});

describe("stats counters", () => {
  it("keeps every key under this project's name in the shared database", async () => {
    const fake = new FakeRedis();
    setRedisForTests(fake as never);
    await recordEvent({ e: "copy_svg", slug: "heart", style: "solid" }, "1.1.1.1");
    await recordEvent({ e: "download_all", v: "white" }, "1.1.1.1");
    const keys = [...fake.hashes.keys(), ...fake.zsets.keys(), ...fake.counters.keys()];
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(key).toMatch(/^liteicons:local:/);
  });

  it("records events and summarizes them per day, icon, style and download", async () => {
    const fake = new FakeRedis();
    setRedisForTests(fake as never);
    const now = new Date("2026-12-01T05:00:00Z");
    const yesterday = new Date("2026-11-30T05:00:00Z");
    await recordEvent({ e: "copy_svg", slug: "heart", style: "solid" }, "1.1.1.1", now);
    await recordEvent({ e: "copy_svg", slug: "heart", style: "solid" }, "1.1.1.1", now);
    await recordEvent({ e: "download_png", slug: "house", style: "stroke" }, "2.2.2.2", yesterday);
    await recordEvent({ e: "download_all", v: "black" }, "3.3.3.3", now);
    await recordEvent({ e: "bundle_download", n: 4 }, "3.3.3.3", now);
    await recordEvent({ e: "search_miss", q: "whatsapp" }, "3.3.3.3", now);

    const s = await readSummary(now);
    expect(s.connected).toBe(true);
    expect(s.totals.today.all).toBe(4); // 2 copies, Download all, bundle (searches don't count as actions)
    expect(s.totals.week.all).toBe(5);
    expect(s.totals.today.copy_svg).toBe(2);
    expect(s.days.at(-1)).toMatchObject({ day: "2026-12-01", total: 4 });
    expect(s.days.at(-2)).toMatchObject({ day: "2026-11-30", total: 1 });
    expect(s.topIcons).toEqual([
      { slug: "heart", count: 2 },
      { slug: "house", count: 1 },
    ]);
    expect(s.styles).toEqual({ solid: 2, stroke: 1 });
    expect(s.downloadAll).toEqual({ white: 0, black: 1 });
    expect(s.bundles).toEqual({ count: 1, icons: 4 });
    expect(s.misses).toEqual([{ query: "whatsapp", count: 1 }]);
  });

  it("stops one visitor after the per-minute limit", async () => {
    setRedisForTests(new FakeRedis() as never);
    const now = new Date("2026-12-01T05:00:00Z");
    const results = [];
    for (let i = 0; i < RATE_LIMIT + 2; i++) results.push(await recordEvent({ e: "download_all", v: "white" }, "9.9.9.9", now));
    expect(results.filter(Boolean)).toHaveLength(RATE_LIMIT);
    const s = await readSummary(now);
    expect(s.downloadAll.white).toBe(RATE_LIMIT);
  });

  it("does nothing without Upstash", async () => {
    setRedisForTests(null);
    expect(await recordEvent({ e: "download_all", v: "white" }, "1.1.1.1")).toBe(true);
    expect((await readSummary()).connected).toBe(false);
  });
});
