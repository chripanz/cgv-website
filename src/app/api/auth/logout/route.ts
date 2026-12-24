import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAdminFromRequest, invalidateSession, parseSessionCookieValue } from "@/lib/auth";
import { logAdminAction } from "@/lib/logging";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
  const isSecure = request.url.startsWith("https://");
  const cookieStore = await cookies();

  let adminId: string | null = null;
  const sessionCookie = cookieStore.get("cgv_session");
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

  cookieStore.set("cgv_session", "", {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  cookieStore.set("cgv_csrf", "", {
    httpOnly: false,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return NextResponse.json({ ok: true });
}
