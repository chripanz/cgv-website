import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAdminFromRequest, invalidateSession, parseSessionCookieValue, getTrustedClientIp, SESSION_COOKIE, CSRF_COOKIE } from "@/lib/auth";
import { logAdminAction } from "@/lib/logging";

export async function POST(request: Request) {
  const ip = getTrustedClientIp(request);
  const isSecure = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();

  let adminId: string | null = null;
  const sessionCookie = cookieStore.get(SESSION_COOKIE);
  const parsed = sessionCookie ? parseSessionCookieValue(sessionCookie.value) : null;
  if (parsed) {
    const result = await getAdminFromRequest({
      get: (name: string) => {
        const c = cookieStore.get(name);
        return c ? { value: c.value } : undefined;
      },
    });
    adminId = result?.admin.id ?? null;
    try {
      await invalidateSession(parsed.sessionId);
    } catch {
      // ignora errori di invalidazione: il cookie verrà rimosso comunque
    }
  }

  await logAdminAction({
    adminId,
    action: "logout",
    targetType: "admin",
    targetId: adminId ?? undefined,
    ip,
  });

  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  cookieStore.set(CSRF_COOKIE, "", {
    httpOnly: false,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return NextResponse.json({ ok: true });
}
