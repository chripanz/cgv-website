import { NextResponse } from "next/server";
import { assertSuperAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { hashPassword, isLegacyPublicAdminCredential } from "@/lib/auth";
import { readJsonObject } from "@/lib/input-validation";

export async function GET(request: Request) {
  let admin: any;
  try {
    ({ admin } = await assertSuperAdmin(request, false));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  try {
    const rows = await q<any>(`SELECT id, username, role, is_active, is_superadmin, created_at, updated_at FROM admins ORDER BY username ASC`);
    const isSuperAdmin = Number(admin.is_superadmin) === 1;
    return NextResponse.json({ admins: rows, can_disable: isSuperAdmin, can_delete: isSuperAdmin });
  } catch {
    const rows = await q<any>(`SELECT id, username, role, is_active, created_at, updated_at FROM admins ORDER BY username ASC`);
    return NextResponse.json({ admins: rows.map((row) => ({ ...row, is_superadmin: 0 })), can_disable: false, can_delete: false });
  }
}

export async function POST(request: Request) {
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertSuperAdmin(request));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as { username?: string; password?: string };
  const { username, password } = body;
  if (typeof username !== "string" || !/^[A-Za-z0-9._-]{3,64}$/.test(username) || typeof password !== "string" || password.length < 12 || password.length > 200 || isLegacyPublicAdminCredential(password, "")) {
    return NextResponse.json({ error: "Username o password non validi." }, { status: 400 });
  }
  const role = "admin";

  const existing = await qFirst<any>(`SELECT id FROM admins WHERE username = ?`, [
    username,
  ]);
  if (existing) {
    return NextResponse.json({ error: "Username già esistente." }, { status: 409 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(password);
  await qRun(
    `INSERT INTO admins (id, username, password_hash, role, is_active, must_change_password, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, 1, ?, ?)`,
    [id, username, passwordHash, role, now, now]
  );
  await logAdminAction({
    adminId: admin.id,
    action: "create",
    targetType: "admin",
    targetId: id,
    details: { username, role },
    ip,
  });
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
