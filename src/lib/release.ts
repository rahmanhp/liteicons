/** "Nov 30, 2026" */
export function formatReleaseDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "Released today", "Released yesterday", "Released 3 days ago", "Released 2 months ago" … */
export function releasedAgo(isoDate: string, now: Date = new Date()) {
  const released = Date.parse(`${isoDate}T00:00:00Z`);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.max(0, Math.round((today - released) / 86_400_000));
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  let text: string;
  if (days < 7) text = rtf.format(-days, "day");
  else if (days < 30) text = rtf.format(-Math.floor(days / 7), "week");
  else if (days < 365) text = rtf.format(-Math.floor(days / 30), "month");
  else text = rtf.format(-Math.floor(days / 365), "year");
  return `Released ${text}`;
}
