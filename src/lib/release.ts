/** "2026-12-01" → "1 Dec 2026", in UTC so the build machine's time zone never shifts the day. */
export function formatReleaseDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}
