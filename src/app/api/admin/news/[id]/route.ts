import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { isContentStatus, isSlug, readJsonObject } from "@/lib/input-validation";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const row = await qFirst<any>(
    `SELECT * FROM news_articles WHERE id = ?`,
    [id]
  );
  if (!row) return NextResponse.json({ error: "Non trovato." }, { status: 404 });
  return NextResponse.json({ ...row, is_pinned: Number(row.is_pinned) === 1 });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  const existing = await qFirst<any>(
    `SELECT * FROM news_articles WHERE id = ?`,
    [id]
  );
  if (!existing) return NextResponse.json({ error: "Non trovato." }, { status: 404 });

  const parsed = await readJsonObject(request, 224 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as {
    title?: string;
    slug?: string;
    category?: string;
    content?: string;
    status?: string;
    is_pinned?: boolean;
  };
  const { title, slug, category, content, status, is_pinned } = body;
  if ((title !== undefined && (typeof title !== "string" || !title.trim() || title.length > 200)) || (slug !== undefined && !isSlug(slug)) || (category !== undefined && !(category === "iniziativa" || category === "scuola" || category === "avviso")) || (content !== undefined && (typeof content !== "string" || content.length > 200_000)) || (status !== undefined && !isContentStatus(status)) || (is_pinned !== undefined && typeof is_pinned !== "boolean")) {
    return NextResponse.json({ error: "Campi notizia non validi." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const newStatus = status ?? existing.status;
  let publishedAt = existing.published_at;
  if (newStatus === "published" && !existing.published_at) {
    publishedAt = now;
  } else if (newStatus !== "published") {
    publishedAt = null;
  }

  // D1 non accetta binding `undefined`: i campi omessi diventano NULL e
  // COALESCE mantiene i valori esistenti.
  try { await qRun(
    `UPDATE news_articles SET title = COALESCE(?, title), slug = COALESCE(?, slug),
     category = COALESCE(?, category), content = COALESCE(?, content),
     status = COALESCE(?, status), is_pinned = COALESCE(?, is_pinned),
     published_at = ?, updated_at = ?
     WHERE id = ?`,
    [
      title ?? null,
      slug ?? null,
      category ?? null,
      content ?? null,
      status ?? null,
      is_pinned === undefined ? null : is_pinned ? 1 : 0,
      publishedAt ?? null,
      now,
      id,
    ]
  ); } catch {
    return NextResponse.json({ error: "Notizia duplicata o non valida." }, { status: 409 });
  }
  await logAdminAction({
    adminId: admin.id,
    action: "update",
    targetType: "news",
    targetId: id,
    details: { category, status },
    ip,
  });

  if (newStatus === "published" || existing.status === "published") {
    await rebuildPublicCache({ adminId: admin.id, ip });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  const existing = await qFirst<any>(
    `SELECT * FROM news_articles WHERE id = ?`,
    [id]
  );
  if (!existing) return NextResponse.json({ error: "Non trovato." }, { status: 404 });

  await qRun(`DELETE FROM news_articles WHERE id = ?`, [id]);
  await logAdminAction({
    adminId: admin.id,
    action: "delete",
    targetType: "news",
    targetId: id,
    details: { slug: existing.slug },
    ip,
  });
  if (existing.status === "published") {
    await rebuildPublicCache({ adminId: admin.id, ip });
  }
  return NextResponse.json({ ok: true });
}
