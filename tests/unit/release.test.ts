import { describe, expect, it } from "vitest";
import { formatReleaseDate, releasedAgo } from "@/lib/release";

describe("release date", () => {
  it("formats the date in English", () => {
    expect(formatReleaseDate("2026-11-30")).toBe("Nov 30, 2026");
  });

  it("describes how long ago the release was", () => {
    const at = (iso: string) => new Date(`${iso}T12:00:00`);
    expect(releasedAgo("2026-11-30", at("2026-11-30"))).toBe("Released today");
    expect(releasedAgo("2026-11-30", at("2026-12-01"))).toBe("Released yesterday");
    expect(releasedAgo("2026-11-30", at("2026-12-03"))).toBe("Released 3 days ago");
    expect(releasedAgo("2026-11-30", at("2026-12-14"))).toBe("Released 2 weeks ago");
    expect(releasedAgo("2026-11-30", at("2027-02-05"))).toBe("Released 2 months ago");
    expect(releasedAgo("2026-11-30", at("2028-01-10"))).toBe("Released last year");
  });
});
