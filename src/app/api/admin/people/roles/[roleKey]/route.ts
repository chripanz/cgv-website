import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";

type Context = { params: Promise<{ roleKey: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { roleKey } = await params;
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (error: any) { return NextResponse.json({ error: error.message }, { status: error.status ?? 401 }); }
  let body: any; try { body = await request.json(); } catch { return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 }); }
  const label = typeof body.label === "string" ? body.label.trim() : "";
  if (!label || label.length > 80 || !Number.isInteger(Number(body.order_index))) return NextResponse.json({ error: "Nome o ordine del ruolo non valido." }, { status: 400 });
  await qRun(`UPDATE people_roles SET label = ?, order_index = ?, updated_at = ? WHERE role_key = ?`, [label, Number(body.order_index), new Date().toISOString(), roleKey]);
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
