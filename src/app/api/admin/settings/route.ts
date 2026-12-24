import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";

const validKey = (key: unknown): key is string => typeof key === "string" && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(key);

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const rows = await q<any>(`SELECT * FROM settings ORDER BY key ASC`);
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  let body: { key?: string; value?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo richiesta non valido." }, { status: 400 });
  }
  const { key, value } = body;
  if (!validKey(key) || typeof value !== "string") {
    return NextResponse.json({ error: "Chiave o valore non valido." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const existing = await qFirst<any>(`SELECT key FROM settings WHERE key = ?`, [
    key,
  ]);
  if (existing) {
    await qRun(`UPDATE settings SET value = ?, updated_at = ? WHERE key = ?`, [
      value,
      now,
      key,
    ]);
  } else {
    await qRun(
      `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
      [key, value, now]
    );
  }
  await logAdminAction({
    adminId: admin.id,
    action: "update",
    targetType: "setting",
    targetId: key,
    details: { key },
    ip,
  });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true, key, value });
}

export async function PUT(request: Request) {
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  let body: { previousKey?: string; key?: string; value?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Corpo richiesta non valido." }, { status: 400 });
  }
  const { previousKey, key, value } = body;
  if (!validKey(previousKey) || !validKey(key) || typeof value !== "string") {
    return NextResponse.json({ error: "Chiave o valore non valido." }, { status: 400 });
  }
  const existing = await qFirst<any>(`SELECT key FROM settings WHERE key = ?`, [previousKey]);
  if (!existing) return NextResponse.json({ error: "Impostazione non trovata." }, { status: 404 });
  if (key !== previousKey && await qFirst<any>(`SELECT key FROM settings WHERE key = ?`, [key])) {
    return NextResponse.json({ error: "La nuova chiave esiste già." }, { status: 409 });
  }
  await qRun(`UPDATE settings SET key = ?, value = ?, updated_at = ? WHERE key = ?`, [key, value, new Date().toISOString(), previousKey]);
  await logAdminAction({ adminId: admin.id, action: "update", targetType: "setting", targetId: key, details: { previousKey, key }, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true, key, value });
}
