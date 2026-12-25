import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { isContentStatus, isSlug, readJsonObject } from "@/lib/input-validation";

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  if ((category && !(category === "iniziativa" || category === "scuola" || category === "avviso")) || (status && !(status === "draft" || status === "pending" || status === "published"))) return NextResponse.json({ error: "Filtro non valido." }, { status: 400 });
  let sql = "SELECT * FROM news_articles";
  const params: unknown[] = [];
  const conds: string[] = [];
  if (category) {
    conds.push("category = ?");
    params.push(category);
  }
  if (status) {
    conds.push("status = ?");
    params.push(status);
  }
  if (conds.length) sql += " WHERE " + conds.join(" AND ");
  sql += " ORDER BY is_pinned DESC, COALESCE(published_at, created_at) DESC";
  const rows = await q<any>(sql, params);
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
  const body = parsed.value as { title?: string; slug?: string; category?: string; content?: string; status?: string; is_pinned?: boolean };
  const { title, slug, category, content, status = "pending", is_pinned = false } = body;
  if (typeof title !== "string" || !title.trim() || title.length > 200 || !isSlug(slug) || !(category === "iniziativa" || category === "scuola" || category === "avviso") || typeof content !== "string" || content.length > 200_000 || !isContentStatus(status) || typeof is_pinned !== "boolean") {
    return NextResponse.json({ error: "title, slug e categoria richiesti." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const publishedAt = status === "published" ? now : null;
  try { await qRun(
    `INSERT INTO news_articles (id, title, slug, category, content, status, is_pinned, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, title, slug, category, content ?? null, status, is_pinned ? 1 : 0, publishedAt, now, now]
  ); } catch {
    return NextResponse.json({ error: "Notizia duplicata o non valida." }, { status: 409 });
  }
  await logAdminAction({
    adminId: admin.id,
    action: "create",
    targetType: "news",
    targetId: id,
    details: { category, status },
    ip,
  });
  if (status === "published") {
    await rebuildPublicCache({ adminId: admin.id, ip });
  }
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
