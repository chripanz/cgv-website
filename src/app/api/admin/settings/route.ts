import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { SITE_SETTING_CATALOG } from "@/lib/setting-catalog";
import { readJsonObject } from "@/lib/input-validation";
import { isHomeNavbarConfig } from "@/components/public/navigation";

const validKey = (key: unknown): key is string => typeof key === "string" && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(key);
const knownKeys = new Set<string>(SITE_SETTING_CATALOG.map((item) => item.key));
const urlKeys = new Set(["social_facebook", "social_instagram", "cgv_statuto_url", "scuola_registro_url", "scuola_calendario_url", "scuola_orario_url", "libri_link_listini", "mercatino_link_calendario"]);
function validValue(key: unknown, value: unknown): value is string {
  if (typeof key !== "string" || !knownKeys.has(key) || typeof value !== "string" || value.length > 2000) return false;
  if (key === "home_navbar" && value !== "") {
    try { if (!isHomeNavbarConfig(JSON.parse(value))) return false; } catch { return false; }
  }
  if (urlKeys.has(key) && value !== "") {
    try { const url = new URL(value); if (!(["https:", "http:"].includes(url.protocol) && !url.username && !url.password)) return false; }
    catch { return false; }
  }
  if (key === "cgv_email" && value !== "" && (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) return false;
  return true;
}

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

  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as { key?: string; value?: string };
  const { key, value } = body;
  if (!validKey(key) || !validValue(key, value)) {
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
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as { previousKey?: string; key?: string; value?: string };
  const { previousKey, key, value } = body;
  if (!validKey(previousKey) || !knownKeys.has(previousKey) || !validKey(key) || !validValue(key, value)) {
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
