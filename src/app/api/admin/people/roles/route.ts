import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { readJsonObject } from "@/lib/input-validation";

export async function POST(request: Request) {
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body: any = parsed.value;
  const label = typeof body.label === "string" ? body.label.trim() : "";
  const roleKey = typeof body.role_key === "string" && body.role_key ? body.role_key : label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  if (!label || label.length > 80 || !/^[a-z][a-z0-9_]{0,59}$/.test(roleKey) || (body.order_index !== undefined && (!Number.isInteger(body.order_index) || Math.abs(body.order_index) > 100_000))) return NextResponse.json({ error: "Inserisci un nome valido per il ruolo." }, { status: 400 });
  if (await qFirst(`SELECT role_key FROM people_roles WHERE role_key = ?`, [roleKey])) return NextResponse.json({ error: "Questo ruolo esiste già." }, { status: 409 });
  const now = new Date().toISOString();
  await qRun(`INSERT INTO people_roles (role_key, label, order_index, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`, [roleKey, label, body.order_index ?? 0, now, now]);
  await logAdminAction({ adminId: admin.id, action: "create", targetType: "people_role", targetId: roleKey, details: { label }, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true, role_key: roleKey }, { status: 201 });
}
