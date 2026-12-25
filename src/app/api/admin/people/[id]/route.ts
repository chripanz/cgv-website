import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { isSafePhotoUrl, readJsonObject } from "@/lib/input-validation";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params; let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (e: any) { return NextResponse.json({ error: e.message }, { status: e.status ?? 401 }); }
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body: any = parsed.value;
  if (typeof body.name !== "string" || !body.name.trim() || body.name.length > 120 || typeof body.role !== "string" || !/^[a-zA-Z][a-zA-Z0-9_-]{0,59}$/.test(body.role) || !Number.isInteger(body.order_index) || Math.abs(body.order_index) > 100_000 || !isSafePhotoUrl(body.photo_url ?? "") || typeof body.is_active !== "boolean") return NextResponse.json({ error: "Nome, ruolo, immagine o ordine non valido." }, { status: 400 });
  if (!await qFirst(`SELECT role_key FROM people_roles WHERE role_key = ?`, [body.role])) return NextResponse.json({ error: "Seleziona un ruolo esistente." }, { status: 400 });
  const old = await qFirst<any>(`SELECT id FROM people WHERE id = ?`, [id]);
  if (!old) return NextResponse.json({ error: "Persona non trovata." }, { status: 404 });
  await qRun(`UPDATE people SET role = ?, name = ?, photo_url = ?, order_index = ?, is_active = ?, updated_at = ? WHERE id = ?`, [body.role, body.name.trim(), body.photo_url || null, body.order_index, body.is_active ? 1 : 0, new Date().toISOString(), id]);
  await logAdminAction({ adminId: admin.id, action: "update", targetType: "person", targetId: id, details: { role: body.role }, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const { id } = await params; let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (e: any) { return NextResponse.json({ error: e.message }, { status: e.status ?? 401 }); }
  await qRun(`DELETE FROM people WHERE id = ?`, [id]);
  await logAdminAction({ adminId: admin.id, action: "delete", targetType: "person", targetId: id, details: {}, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true });
}
