import { NextResponse, type NextRequest } from "next/server";
import { CHALLENGE, STATS_HEADERS, checkStatsAuth } from "@/lib/stats-auth";

/** Password-protects the private stats page and its API. */
export function middleware(req: NextRequest) {
  const auth = checkStatsAuth(req.headers.get("authorization"));
  if (auth === "disabled") return new NextResponse("Not found", { status: 404, headers: STATS_HEADERS });
  if (auth === "unauthorized") return new NextResponse("Authentication required", { status: 401, headers: CHALLENGE });
  const res = NextResponse.next();
  for (const [k, v] of Object.entries(STATS_HEADERS)) res.headers.set(k, v);
  return res;
}

export const config = { matcher: ["/stats", "/stats/:path*", "/api/stats"] };
