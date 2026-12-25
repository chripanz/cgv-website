"use server";

import { cookies } from "next/headers";
import { getAdminFromRequest, CSRF_COOKIE, validateCsrfToken } from "./auth";

/**
 * Verifica autonomamente autenticazione (e CSRF per operazioni mutanti) in ogni
 * Route Handler/Server Action che modifica dati. Difesa in profondità: il
 * middleware non è l'unica protezione.
 */
export async function assertAdmin(request: Request, requireCsrf = false): Promise<{ admin: any; ip: string }> {
  const cookieStore = await cookies();
  const getCookie = (name: string) => {
    const c = cookieStore.get(name);
    return c ? { value: c.value } : undefined;
  };
  const result = await getAdminFromRequest({ get: getCookie });
  if (!result) {
    const err: any = new Error("Non autorizzato");
    err.status = 401;
    throw err;
  }
  if (Number(result.admin.must_change_password) === 1 && new URL(request.url).pathname !== "/api/admin/account/password") {
    const err: any = new Error("Per continuare devi cambiare la password.");
    err.status = 428;
    throw err;
  }
  if (requireCsrf) {
    const headerToken = request.headers.get("x-csrf-token");
    const cookieToken = (cookieStore.get(CSRF_COOKIE)?.value) ?? null;
    if (!validateCsrfToken(headerToken, cookieToken)) {
      const err: any = new Error("CSRF token non valido");
      err.status = 403;
      throw err;
    }
  }
  const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
  return { admin: result.admin, ip };
}

export async function assertSuperAdmin(request: Request, requireCsrf = true): Promise<{ admin: any; ip: string }> {
  const result = await assertAdmin(request, requireCsrf);
  if (Number(result.admin.is_superadmin) !== 1) {
    const err: any = new Error("Questa operazione è riservata al superamministratore.");
    err.status = 403;
    throw err;
  }
  return result;
}
