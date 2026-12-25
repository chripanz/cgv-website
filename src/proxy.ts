import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";

/**
 * proxy.ts — Guardia di accesso al pannello di amministrazione.
 *
 * (Next.js 16: `middleware.ts` è deprecato e rinominato `proxy.ts`;
 * il proxy gira di default nel runtime Node.js, dove `getCloudflareContext`
 * ha accesso ai binding D1 anche in `next dev` tramite
 * `initOpenNextCloudflareForDev()`.)
 *
 * Regole:
 * - /admin/login e /admin/logout sono pubbliche.
 * - Tutte le altre rotte /admin richiedono una sessione valida (cookie cgv_session)
 *   verificata contro D1. Senza sessione → redirect su /admin/login.
 * - Se D1 non è raggiungibile, il pannello è INACCESSIBILE (503).
 * - Le rotte pubbliche non toccano D1: leggono dalla cache KV.
 */

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Login e logout sono sempre raggiungibili (anche senza sessione/DB)
  if (pathname === "/admin/logout") {
    return NextResponse.next();
  }
  if (pathname === "/admin/login") {
    try {
      const result = await getAdminFromRequest(request.cookies);
      if (result?.admin) return NextResponse.redirect(new URL(Number(result.admin.must_change_password) === 1 ? "/admin/password" : "/admin/dashboard", request.url));
    } catch { /* Il form rimane accessibile se il database non risponde. */ }
    return NextResponse.next();
  }

  // Qualsiasi altra rotta /admin richiede autenticazione + DB disponibile
  let admin;
  try {
    const result = await getAdminFromRequest(request.cookies);
    admin = result?.admin;
  } catch {
    // D1 non raggiungibile → pannello inaccessibile per sicurezza
    return new NextResponse(
      "Pannello di amministrazione temporaneamente non disponibile (database non raggiungibile).",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  }

  if (!admin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (Number(admin.must_change_password) === 1 && pathname !== "/admin/password") {
    return NextResponse.redirect(new URL("/admin/password", request.url));
  }
  if ((pathname === "/admin/admins" || pathname.startsWith("/admin/admins/")) && Number(admin.is_superadmin) !== 1) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}
