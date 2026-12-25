import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Per-request nonce and browser security policy. Authentication and authorization
 * live in the protected server layout and every API handler; Proxy is only an
 * early response/header layer, as required by the Next.js 16 contract.
 */
export const config = {
  matcher: [{
    source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
    missing: [
      { type: "header", key: "next-router-prefetch" },
      { type: "header", key: "purpose", value: "prefetch" },
    ],
  }],
};

export function proxy(request: NextRequest) {
  const isProduction = process.env.NODE_ENV === "production";
  const nonce = crypto.randomUUID();
  const csp = isProduction ? [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' https: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ") : null;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-cgv-admin-route", request.nextUrl.pathname);
  if (csp) {
    requestHeaders.set("Content-Security-Policy", csp);
    requestHeaders.set("x-nonce", nonce);
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (csp) response.headers.set("Content-Security-Policy", csp);
  return response;
}
