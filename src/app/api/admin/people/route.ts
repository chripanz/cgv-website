import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { isSafePhotoUrl, readJsonObject } from "@/lib/input-validation";

const valid = (name: unknown, role: unknown) => typeof name === "string" && name.trim().length > 0 && name.length <= 120 && typeof role === "string" && /^[a-zA-Z][a-zA-Z0-9_-]{0,59}$/.test(role);

export async function GET(request: Request) {
  try { await assertAdmin(request); } catch (e: any) { return NextResponse.json({ error: e.message }, { status: e.status ?? 401 }); }
  const people = await q<any>(`SELECT * FROM people ORDER BY order_index, name`);
  const safePeople = people.map((person) => ({ ...person, is_active: Boolean(person.is_active), photo_url: isSafePhotoUrl(person.photo_url) ? person.photo_url : null }));
  const defaultRoles = [
    { role_key: "presidente", label: "Presidente", order_index: 0 },
    { role_key: "vicepresidente", label: "Vicepresidente", order_index: 1 },
    { role_key: "segretario", label: "Segretario", order_index: 2 },
    { role_key: "referente_mercatino", label: "Referente Mercatino Libri", order_index: 3 },
    { role_key: "referente_dsa_bes", label: "Referente DSA e BES", order_index: 4 },
    { role_key: "collaboratore", label: "Collaboratore del Comitato", order_index: 5 },
  ];
  const roles = await q(`SELECT role_key, label, order_index FROM people_roles ORDER BY order_index, label`).catch(() => defaultRoles);
  return NextResponse.json({ people: safePeople, roles });
}

export async function POST(request: Request) {
  let admin: any; let ip: string;
  try { ({ admin, ip } = await assertAdmin(request, true)); } catch (e: any) { return NextResponse.json({ error: e.message }, { status: e.status ?? 401 }); }
  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body: any = parsed.value;
  if (!valid(body.name, body.role)) return NextResponse.json({ error: "Nome e ruolo validi sono richiesti." }, { status: 400 });
  if (!await qFirst(`SELECT role_key FROM people_roles WHERE role_key = ?`, [body.role])) return NextResponse.json({ error: "Seleziona un ruolo esistente." }, { status: 400 });
  if (!isSafePhotoUrl(body.photo_url ?? "") || (body.order_index !== undefined && (!Number.isInteger(body.order_index) || Math.abs(body.order_index) > 100_000)) || (body.is_active !== undefined && typeof body.is_active !== "boolean")) return NextResponse.json({ error: "Immagine, ordine o stato non valido." }, { status: 400 });
  const id = crypto.randomUUID(); const now = new Date().toISOString();
  try { await qRun(`INSERT INTO people (id, role, name, photo_url, order_index, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [id, body.role, body.name.trim(), body.photo_url || null, body.order_index ?? 0, body.is_active === false ? 0 : 1, now, now]); }
  catch { return NextResponse.json({ error: "Persona non valida." }, { status: 409 }); }
  await logAdminAction({ adminId: admin.id, action: "create", targetType: "person", targetId: id, details: { role: body.role }, ip });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
