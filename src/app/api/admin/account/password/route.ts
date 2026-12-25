import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { assertAdmin } from "@/lib/route-auth";
import { comparePassword, getAdminFromRequest, hashPassword } from "@/lib/auth";
import { qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { isLegacyPublicAdminCredential } from "@/lib/auth";
import { readJsonObject } from "@/lib/input-validation";

export async function PUT(request: Request) {
  let ip: string;
  try { ({ ip } = await assertAdmin(request, true)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  const cookieStore = await cookies();
  const session = await getAdminFromRequest({ get: (name) => { const cookie = cookieStore.get(name); return cookie ? { value: cookie.value } : undefined; } });
  if (!session) return NextResponse.json({ error: "Sessione non valida." }, { status: 401 });
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body: any = parsed.value;
  if (typeof body.currentPassword !== "string" || body.currentPassword.length > 256 || typeof body.newPassword !== "string" || body.newPassword.length < 12 || body.newPassword.length > 200 || isLegacyPublicAdminCredential(body.newPassword, "")) return NextResponse.json({ error: "La nuova password deve contenere da 12 a 200 caratteri e non può essere la password pubblica precedente." }, { status: 400 });
  if (!await comparePassword(body.currentPassword, session.admin.password_hash)) return NextResponse.json({ error: "La password attuale non è corretta." }, { status: 403 });
  const passwordHash = await hashPassword(body.newPassword);
  await qRun(`UPDATE admins SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?`, [passwordHash, new Date().toISOString(), session.admin.id]);
  await qRun(`DELETE FROM sessions WHERE admin_id = ? AND id != ?`, [session.admin.id, session.session.id]);
  await logAdminAction({ adminId: session.admin.id, action: "change_password", targetType: "admin", targetId: session.admin.id, details: {}, ip });
  return NextResponse.json({ ok: true });
}
