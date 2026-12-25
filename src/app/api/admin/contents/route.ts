import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import type { Content } from "@/types";
import { isContentStatus, isSlug, readJsonObject } from "@/lib/input-validation";

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const status = searchParams.get("status");
  if ((type && !(type === "page" || type === "section" || type === "block")) || (status && !(status === "draft" || status === "pending" || status === "published"))) return NextResponse.json({ error: "Filtro non valido." }, { status: 400 });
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

  const parsed = await readJsonObject(request, 224 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as { type?: string; slug?: string; title?: string; body?: string | null; status?: string };
  const { type, slug, title, body: contentBody, status = "pending" } = body;
  if (!(type === "page" || type === "section" || type === "block") || !isSlug(slug) || typeof title !== "string" || !title.trim() || title.length > 200 || !(status === "draft" || status === "pending" || status === "published") || (contentBody != null && (typeof contentBody !== "string" || contentBody.length > 200_000))) {
    return NextResponse.json({ error: "type, slug e titolo richiesti." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try { await qRun(
    `INSERT INTO contents (id, type, slug, title, body, status, version, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [id, type, slug, title, contentBody ?? null, status, now, now]
  ); } catch {
    return NextResponse.json({ error: "Contenuto duplicato o non valido." }, { status: 409 });
  }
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
