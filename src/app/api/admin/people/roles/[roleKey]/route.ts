import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { readJsonObject } from "@/lib/input-validation";

type Context = { params: Promise<{ roleKey: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { roleKey } = await params;
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body: any = parsed.value;
  const label = typeof body.label === "string" ? body.label.trim() : "";
  if (!label || label.length > 80 || !Number.isInteger(body.order_index) || Math.abs(body.order_index) > 100_000 || !/^[a-z][a-z0-9_]{0,59}$/.test(roleKey)) return NextResponse.json({ error: "Nome o ordine del ruolo non valido." }, { status: 400 });
  if (!await qFirst(`SELECT role_key FROM people_roles WHERE role_key = ?`, [roleKey])) return NextResponse.json({ error: "Ruolo non trovato." }, { status: 404 });
  await qRun(`UPDATE people_roles SET label = ?, order_index = ?, updated_at = ? WHERE role_key = ?`, [label, body.order_index, new Date().toISOString(), roleKey]);
  await logAdminAction({ adminId: admin.id, action: "update", targetType: "people_role", targetId: roleKey, details: { label }, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const { roleKey } = await params;
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  if (await qFirst(`SELECT id FROM people WHERE role = ? LIMIT 1`, [roleKey])) return NextResponse.json({ error: "Assegna prima un altro ruolo alle persone che lo usano." }, { status: 409 });
  await qRun(`DELETE FROM people_roles WHERE role_key = ?`, [roleKey]);
  await logAdminAction({ adminId: admin.id, action: "delete", targetType: "people_role", targetId: roleKey, details: {}, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true });
}
