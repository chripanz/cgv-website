"use client";

/**
 * admin-fetch.ts — Helper client per le chiamate mutanti (POST/PUT/DELETE) alle
 * API di amministrazione. Legge il token CSRF dal cookie cgv_csrf
 * (httpOnly: false) e lo invia nell'header x-csrf-token.
 */

function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )cgv_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export async function adminJson(
  url: string,
  opts: { method?: string; body?: any } = {},
): Promise<Response> {
  const { method = "GET", body } = opts;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (method !== "GET") {
    const token = getCsrfToken();
    if (token) headers["x-csrf-token"] = token;
    headers["Content-Type"] = "application/json";
  }
  return fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}
