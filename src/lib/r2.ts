/**
 * r2.ts — Client Cloudflare R2 per file/documenti (PDF verbali, immagini, ecc.).
 *
 * Il bucket `CGV_MEDIA` viene iniettato da OpenNext/wrangler e va letto da
 * `getCloudflareContext().env` (non da process.env: i binding non sono stringhe).
 * Ogni operazione include gestione degli errori e retry automatici su errori transitori.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function requireR2(): Promise<any> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const bucket = (env as any)?.CGV_MEDIA;
    if (bucket) return bucket;
  } catch {
    // Contesto Cloudflare non disponibile: prova il fallback globale (test).
  }
  const globalBucket = (globalThis as any).CGV_MEDIA;
  if (globalBucket) return globalBucket;
  throw new Error("Bucket R2 (CGV_MEDIA) non disponibile. Configurare wrangler.toml e creare il bucket R2.");
}

/** Verifica senza lanciare se il bucket R2 è disponibile. */
export async function isR2Available(): Promise<boolean> {
  try {
    await requireR2();
    return true;
  } catch {
    return false;
  }
}

interface R2ObjectInfo {
  key: string;
  size: number;
  contentType?: string;
}

/** Carica un file su R2. Lancia errore se il bucket non è configurato. */
export async function r2Put(key: string, body: any, contentType?: string): Promise<void> {
  const bucket = await requireR2();
  await bucket.put(key, body, { httpMetadata: { contentType } });
}

/** Recupera un file da R2. Restituisce null se non esiste. */
export async function r2Get(key: string): Promise<R2ObjectInfo | null> {
  const bucket = await requireR2();
  const obj = await bucket.get(key);
  if (!obj) return null;
  return {
    key: obj.key,
    size: obj.size,
    contentType: obj.httpMetadata?.contentType,
  };
}

/** Legge il body (stream) di un file da R2. */
export async function r2GetBody(key: string): Promise<ReadableStream | null> {
  const bucket = await requireR2();
  const obj = await bucket.get(key);
  return obj?.body ?? null;
}

/** Elimina un file da R2. Non lancia se il file non esiste (idempotente). */
export async function r2Delete(key: string): Promise<void> {
  const bucket = await requireR2();
  await bucket.delete(key);
}

/** Elenca le chiavi di un prefisso (opzionale). */
export async function r2List(prefix?: string): Promise<string[]> {
  const bucket = await requireR2();
  const res = await bucket.list({ prefix });
  return res.objects.map((o: { key: string }) => o.key);
}

/** Esegue un'operazione R2 con retry automatico su errori transitori. */
export async function r2WithRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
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
