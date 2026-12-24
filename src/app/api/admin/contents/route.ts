import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import type { Content } from "@/types";

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const status = searchParams.get("status");
  let sql = "SELECT * FROM contents";
  const params: unknown[] = [];
  const conds: string[] = [];
  if (type) {
    conds.push("type = ?");
    params.push(type);
  }
  if (status) {
    conds.push("status = ?");
    params.push(status);
  }
  if (conds.length) sql += " WHERE " + conds.join(" AND ");
  sql += " ORDER BY updated_at DESC";
  const rows = await q<Content>(sql, params);
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  let body: { type?: string; slug?: string; title?: string; body?: string; status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo richiesta non valido." }, { status: 400 });
  }
  const { type, slug, title, body: contentBody, status = "pending" } = body;
  if (!type || !slug || !title) {
    return NextResponse.json({ error: "type, slug e titolo richiesti." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await qRun(
    `INSERT INTO contents (id, type, slug, title, body, status, version, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [id, type, slug, title, contentBody ?? null, status, now, now]
  );
  await logAdminAction({
    adminId: admin.id,
    action: "create",
    targetType: "content",
    targetId: id,
    details: { type, slug, status },
    ip,
  });
  if (status === "published") {
    await rebuildPublicCache({ adminId: admin.id, ip });
  }
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
