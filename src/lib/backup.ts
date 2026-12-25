import { q } from "./db";
import { r2Put } from "./r2";

// Only application data needed to rebuild the public site is backed up.
// Authentication secrets, session tokens, IP history, and operational logs
// must never be copied into the shared media bucket.
const BACKUP_QUERIES = [
  ["admins", `SELECT id, username, role, is_active, is_superadmin, must_change_password, created_at, updated_at FROM admins`],
  ["settings", `SELECT key, value, updated_at FROM settings`],
  ["contents", `SELECT id, type, slug, title, body, status, version, created_at, updated_at FROM contents`],
  ["people", `SELECT id, role, name, photo_url, order_index, is_active, created_at, updated_at FROM people`],
  ["people_roles", `SELECT role_key, label, order_index, created_at, updated_at FROM people_roles`],
  ["news_articles", `SELECT id, title, slug, category, content, status, is_pinned, published_at, created_at, updated_at FROM news_articles`],
  ["media", `SELECT id, title, description, kind, variable_name, filename, r2_key, mime_type, size, uploaded_at FROM media`],
] as const;

/** Esegue un backup logico di D1: esporta tutte le tabelle in JSON su R2 (prefisso backups/). */
export async function backupD1(): Promise<{ success: boolean; key?: string; error?: string }> {
  try {
    const data: Record<string, unknown[]> = {};
    for (const [table, statement] of BACKUP_QUERIES) {
      data[table] = await q<Record<string, unknown>>(statement);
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
  } catch {
    return { success: false, error: "Backup D1 non riuscito." };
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
  } catch {
    return { success: false, error: "Backup catalogo R2 non riuscito." };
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
