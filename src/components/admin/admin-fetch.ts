"use client";

/**
 * admin-fetch.ts — Helper client per le chiamate mutanti (POST/PUT/DELETE) alle
 * API di amministrazione. Legge il token CSRF dal cookie __Host-cgv_csrf
 * (httpOnly: false) e lo invia nell'header x-csrf-token.
 */

function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const csrfCookie = process.env.NODE_ENV === "production" ? "__Host-cgv_csrf" : "cgv_csrf";
  const match = document.cookie.match(new RegExp(`(?:^|; )${csrfCookie}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export type AdminErrorPayload = { error?: string };
export type AdminJsonResponse<T> = Omit<Response, "json"> & { json(): Promise<T> };

export async function adminJson<T = AdminErrorPayload>(
  url: string,
  opts: { method?: string; body?: any } = {},
): Promise<AdminJsonResponse<T>> {
  const { method = "GET", body } = opts;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (method !== "GET") {
    const token = getCsrfToken();
    if (token) headers["x-csrf-token"] = token;
    headers["Content-Type"] = "application/json";
  }
  return await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  }) as AdminJsonResponse<T>;
}

export async function readAdminJson<T>(response: Response): Promise<T> {
  return await response.json() as T;
}

export async function adminErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string") {
      return payload.error;
    }
  } catch {
    // Error responses can be empty or non-JSON; use the caller's safe fallback.
  }
  return fallback;
}
