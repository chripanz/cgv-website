/**
 * db.ts — Wrapper tipizzato attorno a Cloudflare D1 (SQLite).
 *
 * Il binding D1 (`CGV_DB`) viene iniettato da OpenNext/wrangler in base a
 * wrangler.toml. Nel runtime Workers/OpenNext i binding NON sono variabili
 * d'ambiente stringa (non compaiono in process.env): vanno letti da
 * `getCloudflareContext().env`.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

async function getDb(): Promise<any> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const db = (env as any)?.CGV_DB;
    if (db) return db;
  } catch {
    // Contesto Cloudflare non disponibile: prova il fallback globale (test).
  }
  const globalDb = (globalThis as any).CGV_DB;
  if (globalDb) return globalDb;
  throw new Error("Database D1 (CGV_DB) non disponibile. Configurare wrangler.toml e creare la risorsa D1.");
}

export async function requireDb() {
  return await getDb();
}

/** Verifica senza lanciare se il database D1 è disponibile. */
export async function isDbAvailable(): Promise<boolean> {
  try {
    await getDb();
    return true;
  } catch {
    return false;
  }
}

/** Esegue una query SELECT restituendo un array di righe tipizzate. */
export async function q<T = unknown>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  const stmt = db.prepare(sql).bind(...params);
  const res = await (stmt as any).all();
  return (res.results ?? []) as T[];
}

/** Esegue una query restituendo la prima riga (o null). */
export async function qFirst<T = unknown>(sql: string, params: unknown[] = []): Promise<T | null> {
  const db = await getDb();
  const stmt = db.prepare(sql).bind(...params);
  return await ((stmt as any).first() as T | null);
}

/** Esegue una query di scrittura (INSERT/UPDATE/DELETE). */
export async function qRun(
  sql: string,
  params: unknown[] = []
): Promise<{ success: boolean; changes?: number; lastRowId?: number | null }> {
  const db = await getDb();
  const stmt = db.prepare(sql).bind(...params);
  const res = await stmt.run();
  return {
    success: res.success,
    changes: res.meta.changes,
    lastRowId: res.meta.last_row_id ?? null,
  };
}

/** Esegue più statement in un batch (transazione implicita di D1). */
export async function qBatch(statements: any[]): Promise<any[]> {
  const db = await getDb();
  return await db.batch(statements);
}

/** Helper per costruire prepared statement già bindati. */
export async function prepare(sql: string, params: unknown[] = []) {
  const db = await getDb();
  return db.prepare(sql).bind(...params);
}
