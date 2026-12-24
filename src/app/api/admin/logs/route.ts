import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q } from "@/lib/db";

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") ?? "100", 10);
  const rows = await q<any>(
    `SELECT * FROM admin_logs ORDER BY created_at DESC LIMIT ?`,
    [limit]
  );
  return NextResponse.json(rows);
}
