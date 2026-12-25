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
  const rawLimit = searchParams.get("limit") ?? "100";
  if (!/^(?:[1-9]\d?|1\d\d|200)$/.test(rawLimit)) return NextResponse.json({ error: "Limite non valido." }, { status: 400 });
  const limit = Number(rawLimit);
  const rows = await q<any>(
    `SELECT * FROM admin_logs ORDER BY created_at DESC LIMIT ?`,
    [limit]
  );
  return NextResponse.json(rows);
}
