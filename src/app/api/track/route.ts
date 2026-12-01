import { parsePayload } from "@/lib/stats-events";
import { recordEvent } from "@/lib/stats-server";

export const runtime = "nodejs";

/** Receives one anonymous usage event from the site (see /privacy). Always answers 204 for valid requests. */
export async function POST(req: Request) {
  // Only the site itself may send events.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return new Response(null, { status: 403 });

  const text = await req.text();
  if (text.length > 512) return new Response(null, { status: 413 });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const payload = parsePayload(raw);
  if (!payload) return new Response(null, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  try {
    const ok = await recordEvent(payload, ip);
    return new Response(null, { status: ok ? 204 : 429 });
  } catch {
    // Counting must never break the site.
    return new Response(null, { status: 204 });
  }
}
