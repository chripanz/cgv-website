// Dichiarazioni minime per i binding Cloudflare (D1, KV, R2).
// Evita conflitti globali con @cloudflare/workers-types e Node.js.

declare namespace Cloudflare {
  interface D1Database {
    prepare(sql: string): D1PreparedStatement;
    batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
    exec(sql: string): Promise<D1Result>;
  }

  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = unknown>(opts?: { column?: string }): Promise<T | null>;
    raw<T = unknown>(opts?: { column?: string }): Promise<T | null>;
    all<T = unknown>(): Promise<D1Result<T>>;
    run(): Promise<D1Result>;
  }

  interface D1Result<T = unknown> {
    results: T[];
    success: boolean;
    meta: {
      duration: number;
      changes?: number;
      last_row_id?: number | null;
      rows_read?: number;
      size?: number;
      after_row_id?: string;
      after_columns?: readonly string[];
    };
  }

  interface KVNamespace {
    get(key: string, opts?: { type: "text" }): Promise<string | null>;
    get(key: string, opts?: { type: "json" }): Promise<any | null>;
    get(key: string, opts?: { type: "arrayBuffer" }): Promise<ArrayBuffer | null>;
    put(key: string, value: string | ArrayBuffer): Promise<void>;
    delete(key: string): Promise<void>;
  }

  interface R2Bucket {
    put(key: string, body: any, opts?: { httpMetadata?: { contentType?: string } }): Promise<void>;
    get(key: string): Promise<R2Object | null>;
    delete(key: string): Promise<void>;
    list(opts?: { prefix?: string }): Promise<{ objects: R2Object[] }>;
  }

  interface R2Object {
    key: string;
    size: number;
    httpMetadata?: { contentType?: string };
    body: ReadableStream | null;
  }
}

declare const CGV_DB: Cloudflare.D1Database;
declare const CGV_CACHE: Cloudflare.KVNamespace;
declare const CGV_MEDIA: Cloudflare.R2Bucket;
