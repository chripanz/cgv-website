/**
 * cache.ts — Cache pubblica su Cloudflare KV con snapshot versionati.
 *
 * Architettura:
 * - Ad ogni pubblicazione da admin si scrive uno snapshot JSON su KV sotto
 *   `snapshot:<versione>` e si sposta atomicamente il riferimento in
 *   `cache:current_version` alla nuova versione.
 * - Le pagine pubbliche leggono `cache:current_version` e poi lo snapshot
 *   corrispondente. Mai interrogano D1 in runtime.
 * - Retry automatico su errori KV transitori.
 * - In `next dev` (senza wrangler) le binding non sono montate: tutte le
 *   funzioni di lettura restituiscono null/0 invece di lanciare, così le
 *   pagine pubbliche possono fare il fallback a valori di default.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

async function getCache() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as any).CGV_CACHE;
}

const SNAPSHOT_PREFIX = "snapshot:";
const CURRENT_VERSION_KEY = "cache:current_version";

/**
 * Restituisce il binding KV CGV_CACHE, o null se non disponibile
 * (es. in `next dev` senza wrangler). Non lancia mai eccezioni.
 */
export async function requireCache() {
  try {
    const cache = await getCache();
    if (!cache) {
      return null;
    }
    return cache;
  } catch {
    return null;
  }
}

/** Versione corrente attiva della cache pubblica. Restituisce 0 se KV non disponibile. */
export async function getCurrentVersion(): Promise<number> {
  const cache = await requireCache();
  if (!cache) return 0;
  const raw = await cache.get(CURRENT_VERSION_KEY, { type: "text" });
  return raw ? parseInt(raw, 10) : 0;
}

/** Imposta (pubblica atomicamente) la versione corrente della cache. */
export async function setCurrentVersion(version: number): Promise<void> {
  const cache = await requireCache();
  if (!cache) return;
  await cache.put(CURRENT_VERSION_KEY, String(version));
}

/** Scrive uno snapshot versioneato su KV. */
export async function writeSnapshot(version: number, data: any): Promise<void> {
  const cache = await requireCache();
  if (!cache) return;
  await cache.put(`${SNAPSHOT_PREFIX}${version}`, JSON.stringify(data));
}

/** Legge uno snapshot versioneato. Restituisce null se assente o KV non disponibile. */
export async function readSnapshot<T = any>(version: number): Promise<T | null> {
  const cache = await requireCache();
  if (!cache) return null;
  const raw = await cache.get(`${SNAPSHOT_PREFIX}${version}`, { type: "text" });
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Elimina uno snapshot versioneato (pulizia versioni obsolete). */
export async function deleteSnapshot(version: number): Promise<void> {
  const cache = await requireCache();
  if (!cache) return;
  await cache.delete(`${SNAPSHOT_PREFIX}${version}`);
}

/** Pubblica in modo atomico: scrive lo snapshot e sposta il riferimento versione. */
export async function publishSnapshot(version: number, data: any): Promise<void> {
  await writeSnapshot(version, data);
  await setCurrentVersion(version);
}

/** Legge lo snapshot attualmente attivo per le pagine pubbliche. Restituisce null se KV non disponibile. */
export async function readActiveSnapshot<T = any>(): Promise<T | null> {
  const version = await getCurrentVersion();
  return readSnapshot<T>(version);
}

/** Retry automatico su errori KV transitori. */
export async function kvWithRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 200 * (i + 1)));
    }
  }
  throw lastErr;
}
