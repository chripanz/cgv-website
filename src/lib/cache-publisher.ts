/// <reference types="@cloudflare/workers-types" />

import { DurableObject } from "cloudflare:workers";

const ACTIVE_SNAPSHOT_KEY = "cache:active_snapshot";
const MAX_SNAPSHOT_BYTES = 24 * 1024 * 1024;
const MIN_WRITE_INTERVAL_MS = 1_000;
const LEGACY_CLEANUP_DELAY_MS = 60 * 60 * 1_000;

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

interface PublisherKv {
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: { prefix: string; limit: number; cursor?: string }): Promise<{
    keys: Array<{ name: string }>;
    list_complete: boolean;
    cursor?: string;
  }>;
}

/**
 * One Durable Object owns all writes to the public KV snapshot key. KV readers
 * may temporarily see an older value across locations, but each value is a
 * complete snapshot: there is no version pointer or second key to race with.
 */
export class CachePublisher extends DurableObject<{ CGV_CACHE: PublisherKv }> {
  private publishTail: Promise<void> = Promise.resolve();

  constructor(
    state: DurableObjectState,
    env: { CGV_CACHE: PublisherKv },
  ) {
    super(state, env);
  }

  private async withPublishLock<T>(task: () => Promise<T>): Promise<T> {
    const previous = this.publishTail;
    let release!: () => void;
    this.publishTail = new Promise<void>((resolve) => { release = resolve; });
    await previous;
    try {
      return await task();
    } finally {
      release();
    }
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/reserve" && request.method === "POST") {
      const version = await this.withPublishLock(async () => {
        return this.ctx.storage.transaction(async (tx) => {
          const current = (await tx.get<number>("next_version")) ?? 0;
          const next = current + 1;
          await tx.put("next_version", next);
          return next;
        });
      });
      return jsonResponse({ version });
    }

    if (url.pathname === "/migrate" && request.method === "POST") {
      const legacyVersion = Number(url.searchParams.get("legacyVersion"));
      if (!Number.isSafeInteger(legacyVersion) || legacyVersion < 1) {
        return new Response("Versione legacy non valida.", { status: 400 });
      }
      const snapshot = await request.text();
      if (new TextEncoder().encode(snapshot).byteLength > MAX_SNAPSHOT_BYTES) {
        return new Response("Snapshot oltre il limite consentito.", { status: 413 });
      }
      try {
        JSON.parse(snapshot);
      } catch {
        return new Response("Snapshot JSON non valido.", { status: 400 });
      }
      const migrated = await this.withPublishLock(async () => {
        const active = (await this.ctx.storage.get<number>("active_version")) ?? 0;
        const reserved = (await this.ctx.storage.get<number>("next_version")) ?? 0;
        if (active !== 0 || reserved !== 0) return false;
        await this.ctx.storage.put({
          active_version: 1,
          next_version: 1,
          legacy_snapshot_version: legacyVersion,
        });
        await this.env.CGV_CACHE.put(ACTIVE_SNAPSHOT_KEY, snapshot);
        await this.ctx.storage.put("last_write_at", Date.now());
        await this.ctx.storage.setAlarm(Date.now() + LEGACY_CLEANUP_DELAY_MS);
        return true;
      });
      return jsonResponse({ migrated });
    }

    const publishMatch = url.pathname.match(/^\/publish\/(\d+)$/);
    if (publishMatch && request.method === "POST") {
      const version = Number(publishMatch[1]);
      if (!Number.isSafeInteger(version) || version < 1) return new Response("Versione non valida.", { status: 400 });

      const declaredLength = request.headers.get("content-length");
      if (declaredLength !== null) {
        const length = Number(declaredLength);
        if (!Number.isSafeInteger(length) || length < 0 || length > MAX_SNAPSHOT_BYTES) {
          return new Response("Snapshot oltre il limite consentito.", { status: 413 });
        }
      }
      const snapshot = await request.text();
      if (new TextEncoder().encode(snapshot).byteLength > MAX_SNAPSHOT_BYTES) {
        return new Response("Snapshot oltre il limite consentito.", { status: 413 });
      }
      try {
        JSON.parse(snapshot);
      } catch {
        return new Response("Snapshot JSON non valido.", { status: 400 });
      }

      const published = await this.withPublishLock(async () => {
        const current = (await this.ctx.storage.get<number>("active_version")) ?? 0;
        if (version <= current) return false;

        const lastWriteAt = (await this.ctx.storage.get<number>("last_write_at")) ?? 0;
        const delay = MIN_WRITE_INTERVAL_MS - (Date.now() - lastWriteAt);
        if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));

        // Re-check after waiting in case a newer generation was published.
        const latestPublished = (await this.ctx.storage.get<number>("active_version")) ?? 0;
        if (version <= latestPublished) return false;

        // Persist the accepted generation before the external write. If KV
        // reports an ambiguous failure, an older generation must never win.
        await this.ctx.storage.put("active_version", version);
        await this.env.CGV_CACHE.put(ACTIVE_SNAPSHOT_KEY, snapshot);
        await this.ctx.storage.put("last_write_at", Date.now());
        return true;
      });

      if (!published) return new Response("Snapshot superato da una pubblicazione più recente.", { status: 409 });
      return jsonResponse({ ok: true, version });
    }

    return new Response("Not found", { status: 404 });
  }

  async alarm(): Promise<void> {
    const legacyVersion = await this.ctx.storage.get<number>("legacy_snapshot_version");
    if (!legacyVersion) return;
    const cursor = await this.ctx.storage.get<string>("legacy_cleanup_cursor");
    const page = await this.env.CGV_CACHE.list({ prefix: "snapshot:", limit: 500, cursor });
    const keep = `snapshot:${legacyVersion}`;
    const obsolete = page.keys.map((key) => key.name).filter((key) => key !== keep);
    if (obsolete.length) await Promise.all(obsolete.map((key) => this.env.CGV_CACHE.delete(key)));

    if (page.list_complete) {
      await this.ctx.storage.delete("legacy_cleanup_cursor");
      await this.ctx.storage.delete("legacy_snapshot_version");
      return;
    }
    await this.ctx.storage.put("legacy_cleanup_cursor", page.cursor);
    await this.ctx.storage.setAlarm(Date.now() + 1_000);
  }
}
