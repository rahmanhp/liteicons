/**
 * HTTP Basic Auth for /stats and /api/stats. Any user name works; the password is STATS_PASSWORD (set in Vercel).
 * Without STATS_PASSWORD the pages don't exist (404), so a missing setting never exposes them.
 */
export type AuthResult = "ok" | "unauthorized" | "disabled";

export function checkStatsAuth(header: string | null, password = process.env.STATS_PASSWORD): AuthResult {
  if (!password) return "disabled";
  if (!header?.startsWith("Basic ")) return "unauthorized";
  let decoded = "";
  try {
    decoded = atob(header.slice(6));
  } catch {
    return "unauthorized";
  }
  const given = decoded.slice(decoded.indexOf(":") + 1);
  return safeEqual(given, password) ? "ok" : "unauthorized";
}

/** Compares in time that doesn't depend on where the strings differ. */
function safeEqual(a: string, b: string) {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export const STATS_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export const CHALLENGE = { ...STATS_HEADERS, "WWW-Authenticate": 'Basic realm="Lite Icons stats", charset="UTF-8"' };
