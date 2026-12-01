import type { TrackPayload } from "./stats-events";

/**
 * Sends one anonymous usage event to /api/track (counted for the private /stats page, see /privacy).
 * Fire-and-forget: it never blocks or breaks the action. Skipped when the browser asks not to be tracked.
 */
export function track(payload: TrackPayload) {
  if (typeof window === "undefined") return;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === "1") return;
  const body = JSON.stringify(payload);
  try {
    if (nav.sendBeacon?.(new URL("/api/track", location.origin), new Blob([body], { type: "application/json" }))) return;
  } catch {}
  fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
}
