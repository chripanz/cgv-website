"use server";

import { q } from "./db";
import { r2Put } from "./r2";

const BACKUP_TABLES = [
  "admins",
  "sessions",
  "settings",
  "contents",
  "people",
  "people_roles",
  "news_articles",
  "media",
  "admin_logs",
  "login_attempts",
  "cache_version",
  "backups",
];

/** Esegue un backup logico di D1: esporta tutte le tabelle in JSON su R2 (prefisso backups/). */
export async function backupD1(): Promise<{ success: boolean; key?: string; error?: string }> {
  try {
    const data: Record<string, unknown[]> = {};
    for (const table of BACKUP_TABLES) {
      try {
        data[table] = await q<any>(`SELECT * FROM ${table}`);
      } catch {
        data[table] = [];
      }
    }
    const payload = JSON.stringify(
      { exported_at: new Date().toISOString(), data },
      null,
      2
    );
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `backups/d1-${ts}.json`;
    await r2Put(key, payload, "application/json");
    return { success: true, key };
  } catch (err: any) {
    return { success: false, error: err?.message ?? String(err) };
  }
}

/** Esegue un backup del catalogo R2 (manifesto degli oggetti presenti su CGV_MEDIA). */
export async function backupR2Catalog(): Promise<{ success: boolean; key?: string; error?: string }> {
  try {
    const { r2List } = await import("./r2");
    const keys = await r2List("backups/");
    const manifest = { exported_at: new Date().toISOString(), object_count: keys.length, keys };
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    const key = `backups/r2-catalog-${ts}.json`;
    await r2Put(key, JSON.stringify(manifest, null, 2), "application/json");
    return { success: true, key };
  } catch (err: any) {
    return { success: false, error: err?.message ?? String(err) };
  }
}

/** Registra l'esito di un backup nella tabella backups. */
export async function logBackup(params: { type: "d1" | "r2"; status: "success" | "failed"; details?: string | null }): Promise<void> {
  const { qRun } = await import("./db");
  await qRun(
    `INSERT INTO backups (id, type, status, details, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), params.type, params.status, params.details ?? null, new Date().toISOString()]
  );
}
