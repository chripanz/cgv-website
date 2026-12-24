import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { hashPassword } from "@/lib/auth";

export async function GET(request: Request) {
  let admin: any;
  try {
    ({ admin } = await assertAdmin(request));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  try {
    const rows = await q<any>(`SELECT id, username, role, is_active, is_superadmin, created_at, updated_at FROM admins ORDER BY username ASC`);
    return NextResponse.json({ admins: rows, can_disable: true, can_delete: Number(admin.is_superadmin) === 1 });
  } catch {
    const rows = await q<any>(`SELECT id, username, role, is_active, created_at, updated_at FROM admins ORDER BY username ASC`);
    return NextResponse.json({ admins: rows.map((row) => ({ ...row, is_superadmin: 0 })), can_disable: true, can_delete: false });
  }
}

export async function POST(request: Request) {
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  let body: { username?: string; password?: string; role?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo richiesta non valido." }, { status: 400 });
  }
  const { username, password, role = "admin" } = body;
  if (!username || !password) {
    return NextResponse.json({ error: "Username e password richiesti." }, { status: 400 });
  }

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
    `INSERT INTO admins (id, username, password_hash, role, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?)`,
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
