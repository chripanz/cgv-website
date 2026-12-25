import { getCloudflareContext } from "@opennextjs/cloudflare";

const PUBLISHER_NAME = "public-site-cache";
const ACTIVE_SNAPSHOT_KEY = "cache:active_snapshot";
const ACTIVE_VERSION_KEY = "cache:active_version";
const LEGACY_CURRENT_VERSION_KEY = "cache:current_version";
let localReservedVersion = 0;
let localPublishTail: Promise<void> = Promise.resolve();

async function getCache() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as any).CGV_CACHE;
}

async function getLegacySnapshot<T>(cache: any): Promise<{ version: number; snapshot: T } | null> {
  if (!cache) return null;
  const rawVersion = await cache.get(LEGACY_CURRENT_VERSION_KEY, { type: "text" });
  const version = Number(rawVersion);
  if (!Number.isSafeInteger(version) || version < 1) return null;
  const raw = await cache.get(`snapshot:${version}`, { type: "text" });
  if (!raw) return null;
  try {
    return { version, snapshot: JSON.parse(raw) as T };
  } catch {
    return null;
  }
}

async function getPublisherOrNull() {
  const { env } = await getCloudflareContext({ async: true });
  const namespace = (env as any).CGV_CACHE_PUBLISHER;
  if (!namespace) return null;
  return namespace.get(namespace.idFromName(PUBLISHER_NAME));
}

async function callPublisher(path: string, init?: RequestInit): Promise<Response> {
  const publisher = await getPublisherOrNull();
  if (!publisher) throw new Error("Durable Object CGV_CACHE_PUBLISHER non disponibile.");
  return publisher.fetch(new Request(`https://cache-publisher.internal${path}`, init));
}

function allowLocalKvPublisher(): boolean {
  return process.env.NODE_ENV === "development";
}

async function reserveLocalSnapshotVersion(): Promise<number> {
  const cache = await getCache();
  if (!cache) throw new Error("KV CGV_CACHE non disponibile.");
  const current = Number(await cache.get(ACTIVE_VERSION_KEY, { type: "text" }));
  const activeVersion = Number.isSafeInteger(current) && current > 0 ? current : 0;
  localReservedVersion = Math.max(localReservedVersion, activeVersion) + 1;
  return localReservedVersion;
}

async function publishLocalSnapshot(version: number, body: string): Promise<boolean> {
  const previous = localPublishTail;
  let release!: () => void;
  localPublishTail = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try {
    const cache = await getCache();
    if (!cache) throw new Error("KV CGV_CACHE non disponibile.");
    const current = Number(await cache.get(ACTIVE_VERSION_KEY, { type: "text" }));
    const activeVersion = Number.isSafeInteger(current) && current > 0 ? current : 0;
    if (version <= activeVersion) return false;
    await cache.put(ACTIVE_SNAPSHOT_KEY, body);
    await cache.put(ACTIVE_VERSION_KEY, String(version));
    return true;
  } finally {
    release();
  }
}

async function migrateLegacySnapshot(version: number, data: unknown): Promise<boolean> {
  const body = JSON.stringify(data);
  if (typeof body !== "string") return false;
  if (new TextEncoder().encode(body).byteLength > 24 * 1024 * 1024) return false;
  if (allowLocalKvPublisher() && !(await getPublisherOrNull())) {
    const cache = await getCache();
    if (!cache) return false;
    await cache.put(ACTIVE_SNAPSHOT_KEY, body);
    await cache.put(ACTIVE_VERSION_KEY, String(version));
    return true;
  }
  const response = await callPublisher(`/migrate?legacyVersion=${version}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  return response.ok;
}

/** Allocates a monotonically increasing publication generation. */
export async function reserveSnapshotVersion(): Promise<number> {
  if (allowLocalKvPublisher() && !(await getPublisherOrNull())) {
    return reserveLocalSnapshotVersion();
  }
  const response = await callPublisher("/reserve", { method: "POST" });
  if (!response.ok) throw new Error("Impossibile riservare una versione della cache.");
  const payload = (await response.json()) as { version?: number };
  if (!Number.isSafeInteger(payload.version) || (payload.version ?? 0) < 1) {
    throw new Error("Il servizio cache ha restituito una versione non valida.");
  }
  return payload.version!;
}

/** Publishes a complete snapshot through the serialized Durable Object. */
export async function publishSnapshot(version: number, data: unknown): Promise<boolean> {
  const body = JSON.stringify(data);
  if (typeof body !== "string") throw new Error("Lo snapshot pubblico non è serializzabile.");
  if (new TextEncoder().encode(body).byteLength > 24 * 1024 * 1024) {
    throw new Error("Lo snapshot pubblico supera il limite di 24 MiB.");
  }
  if (allowLocalKvPublisher() && !(await getPublisherOrNull())) {
    return publishLocalSnapshot(version, body);
  }
  const response = await callPublisher(`/publish/${version}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  if (response.status === 409) return false;
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(body || "Pubblicazione della cache non riuscita.");
  }
  return true;
}

/** Reads one complete snapshot value; KV can briefly return its previous version across locations. */
export async function readActiveSnapshot<T = unknown>(): Promise<T | null> {
  const cache = await getCache();
  if (!cache) throw new Error("KV CGV_CACHE non disponibile.");
  const active = await cache.get(ACTIVE_SNAPSHOT_KEY, { type: "text" });
  if (active) {
    try {
      return JSON.parse(active) as T;
    } catch {
      throw new Error("La cache pubblica contiene JSON non valido.");
    }
  }

  // One-time compatibility migration for the existing production KV cache.
  const legacy = await getLegacySnapshot<T>(cache);
  if (legacy === null) return null;
  try {
    await migrateLegacySnapshot(legacy.version, legacy.snapshot);
  } catch {
    // Keep serving the already published KV snapshot if the one-time copy
    // cannot complete; a later request will retry it.
  }
  return legacy.snapshot;
}
