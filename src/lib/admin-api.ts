"use server";

/**
 * admin-api.ts — Helper per chiamare le API di amministrazione dalle Server
 * Component del pannello. Inoltra i cookie di sessione (cgv_session, cgv_csrf)
 * affinché ogni route handler possa verificare autonomamente auth + CSRF.
 *
 * Nota: `fetch` lato server richiede un URL assoluto. Le pagine del pannello
 * leggono i dati direttamente da D1 con `q()`; questo helper resta disponibile
 * per chiamate HTTP interne costruendo l'origine dalla richiesta corrente.
 */

import { cookies, headers } from "next/headers";

async function cookieHeader(): Promise<string> {
  const store = await cookies();
  return store
    .getAll()
    .map((c) => `${c.name}=${encodeURIComponent(c.value)}`)
    .join("; ");
}

async function absoluteUrl(path: string): Promise<string> {
  if (/^https?:\/\//i.test(path)) return path;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto = h.get("x-forwarded-proto") ?? "http";
    return `${proto}://${host}${path.startsWith("/") ? path : `/${path}`}`;
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return new URL(path, base).toString();
}

export async function adminFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers: Record<string, string> = { cookie: await cookieHeader() };

  if (init.headers) {
    const h = new Headers(init.headers);
    h.forEach((value, key) => {
      headers[key] = value;
    });
  }
  return fetch(await absoluteUrl(path), {
    cache: "no-store",
    headers,
    ...init,
  });
}

export async function adminGet<T = any>(path: string): Promise<T> {
  const res = await adminFetch(path);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Errore API ${res.status}`);
  }
  return res.json();
}
