import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { resolveContentBody } from "@/lib/site-content";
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
  const row = await qFirst<any>(`SELECT * FROM contents WHERE id = ?`, [
    id,
  ]);
  if (!row) return NextResponse.json({ error: "Non trovato." }, { status: 404 });
  const settings = await q<{ key: string; value: string | null }>(`SELECT key, value FROM settings`);
  return NextResponse.json({ ...row, body: resolveContentBody(row.slug, row.body, settings) });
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

  const existing = await qFirst<any>(`SELECT * FROM contents WHERE id = ?`, [
    id,
  ]);
  if (!existing) return NextResponse.json({ error: "Non trovato." }, { status: 404 });

  const parsed = await readJsonObject(request, 224 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as { type?: string; slug?: string; title?: string; body?: string | null; status?: string };
  const { type, slug, title, body: contentBody, status } = body;
  if ((type !== undefined && !(type === "page" || type === "section" || type === "block")) || (slug !== undefined && !isSlug(slug)) || (title !== undefined && (typeof title !== "string" || !title.trim() || title.length > 200)) || (status !== undefined && !isContentStatus(status)) || (contentBody !== undefined && contentBody !== null && (typeof contentBody !== "string" || contentBody.length > 200_000))) {
    return NextResponse.json({ error: "Campi contenuto non validi." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const version = (existing.version ?? 0) + 1;
  // D1 non accetta binding `undefined`: normalizziamo i campi omessi a NULL,
  // così COALESCE mantiene i valori esistenti.
  try { await qRun(
    `UPDATE contents SET type = COALESCE(?, type), slug = COALESCE(?, slug),
     title = COALESCE(?, title), body = COALESCE(?, body),
     status = COALESCE(?, status), version = ?, updated_at = ?
     WHERE id = ?`,
    [
      type ?? null,
      slug ?? null,
      title ?? null,
      contentBody ?? null,
      status ?? null,
      version,
      now,
      id,
    ]
  ); } catch {
    return NextResponse.json({ error: "Contenuto duplicato o non valido." }, { status: 409 });
  }
  await logAdminAction({
    adminId: admin.id,
    action: "update",
    targetType: "content",
    targetId: id,
    details: { type, slug, title, status, version },
    ip,
  });

  const newStatus = status ?? existing.status;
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

  const existing = await qFirst<any>(`SELECT * FROM contents WHERE id = ?`, [
    id,
  ]);
  if (!existing) return NextResponse.json({ error: "Non trovato." }, { status: 404 });

  await qRun(`DELETE FROM contents WHERE id = ?`, [id]);
  await logAdminAction({
    adminId: admin.id,
    action: "delete",
    targetType: "content",
    targetId: id,
    details: { type: existing.type, slug: existing.slug },
    ip,
  });
  if (existing.status === "published") {
    await rebuildPublicCache({ adminId: admin.id, ip });
  }
  return NextResponse.json({ ok: true });
}
