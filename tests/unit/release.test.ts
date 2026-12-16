import { describe, expect, it } from "vitest";
import { formatReleaseDate } from "@/lib/release";

describe("release date", () => {
  it("formats the date in English, in UTC", () => {
    expect(formatReleaseDate("2026-11-30")).toBe("30 Nov 2026");
    expect(formatReleaseDate("2026-12-01")).toBe("1 Dec 2026");
  });
});
