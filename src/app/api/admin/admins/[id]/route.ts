import { NextResponse } from "next/server";
import { assertSuperAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { readJsonObject } from "@/lib/input-validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertSuperAdmin(request)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body: any = parsed.value;
  const target = await qFirst<any>(`SELECT id, is_superadmin FROM admins WHERE id = ?`, [id]);
  if (!target) return NextResponse.json({ error: "Account non trovato." }, { status: 404 });
  if (id === admin.id || Number(target.is_superadmin) === 1) return NextResponse.json({ error: "Non puoi disattivare il tuo account o quello del superamministratore." }, { status: 409 });
  if (typeof body.is_active !== "boolean") return NextResponse.json({ error: "Stato account non valido." }, { status: 400 });
  await qRun(`UPDATE admins SET is_active = ?, updated_at = ? WHERE id = ?`, [body.is_active ? 1 : 0, new Date().toISOString(), id]);
  if (!body.is_active) await qRun(`DELETE FROM sessions WHERE admin_id = ?`, [id]);
  await logAdminAction({ adminId: admin.id, action: body.is_active ? "enable_admin" : "disable_admin", targetType: "admin", targetId: id, details: {}, ip });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const { id } = await params;
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertSuperAdmin(request)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  const target = await qFirst<any>(`SELECT id, is_superadmin FROM admins WHERE id = ?`, [id]);
  if (!target) return NextResponse.json({ error: "Account non trovato." }, { status: 404 });
  if (id === admin.id || Number(target.is_superadmin) === 1) return NextResponse.json({ error: "Non puoi eliminare il tuo account o quello del superamministratore." }, { status: 409 });
  await qRun(`DELETE FROM admins WHERE id = ?`, [id]);
  await logAdminAction({ adminId: admin.id, action: "delete", targetType: "admin", targetId: id, details: {}, ip });
  return NextResponse.json({ ok: true });
}
