import { NextResponse } from "next/server";

/**
 * Public liveness endpoint. Dependency checks belong in private monitoring:
 * a public GET must not spend D1, KV, or R2 operations.
 */
export function GET() {
  return NextResponse.json(
    { healthy: true },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
