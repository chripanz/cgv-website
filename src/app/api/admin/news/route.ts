import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const status = searchParams.get("status");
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

  let body: { title?: string; slug?: string; category?: string; content?: string; status?: string; is_pinned?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo richiesta non valido." }, { status: 400 });
  }
  const { title, slug, category, content, status = "pending", is_pinned = false } = body;
  if (!title || !slug || !category) {
    return NextResponse.json({ error: "title, slug e categoria richiesti." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const publishedAt = status === "published" ? now : null;
  await qRun(
    `INSERT INTO news_articles (id, title, slug, category, content, status, is_pinned, published_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, title, slug, category, content ?? null, status, is_pinned ? 1 : 0, publishedAt, now, now]
  );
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
