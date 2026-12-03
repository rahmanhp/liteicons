import { CHALLENGE, STATS_HEADERS, checkStatsAuth } from "@/lib/stats-auth";
import { readSummary } from "@/lib/stats-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Summary for the /stats dashboard. Protected by the proxy (src/proxy.ts), and checked again here. */
export async function GET(req: Request) {
  const auth = checkStatsAuth(req.headers.get("authorization"));
  if (auth === "disabled") return new Response("Not found", { status: 404, headers: STATS_HEADERS });
  if (auth === "unauthorized") return new Response("Authentication required", { status: 401, headers: CHALLENGE });
  try {
    return Response.json(await readSummary(), { headers: STATS_HEADERS });
  } catch {
    return Response.json({ error: "Couldn’t read the counters from Upstash." }, { status: 502, headers: STATS_HEADERS });
  }
}
