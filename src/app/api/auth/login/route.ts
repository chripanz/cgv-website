import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
  comparePassword,
  createSession,
  buildSessionCookieValue,
  makeCsrfToken,
} from "@/lib/auth";
import { qFirst, isDbAvailable } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";

export async function POST(request: Request) {
  // Se D1 non è disponibile, il login non può essere eseguito:
  // risposta pulita 503 invece di un crash non gestito.
  if (!(await isDbAvailable())) {
    return NextResponse.json(
      { error: "Database non disponibile. Il servizio admin è temporaneamente inaccessibile." },
      { status: 503 }
    );
  }

  const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
  const isSecure = request.url.startsWith("https://");

  const rateLimit = await checkLoginRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Troppi tentativi di login. Riprova più tardi." },
      { status: 429 }
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo richiesta non valido." }, { status: 400 });
  }
  const { username, password } = body;
  if (!username || !password) {
    await recordFailedLogin(ip);
    return NextResponse.json({ error: "Username e password richiesti." }, { status: 400 });
  }

  const admin = await qFirst<any>(
    `SELECT * FROM admins WHERE username = ? AND is_active = 1`,
    [username]
  );
  if (!admin || !(await comparePassword(password, admin.password_hash))) {
    await recordFailedLogin(ip);
    await logAdminAction({
      adminId: admin?.id,
      action: "login",
      targetType: "admin",
      targetId: admin?.id,
      details: { success: false },
      ip,
    });
    return NextResponse.json({ error: "Credenziali non valide." }, { status: 401 });
  }

  const { sessionId, token } = await createSession(
    admin.id,
    ip,
    request.headers.get("user-agent") ?? undefined
  );
  await resetLoginRateLimit(ip);
  await logAdminAction({
    adminId: admin.id,
    action: "login",
    targetType: "admin",
    targetId: admin.id,
    details: { success: true },
    ip,
  });

  const csrfToken = makeCsrfToken();
  const cookieStore = await cookies();
  cookieStore.set("cgv_session", buildSessionCookieValue(sessionId, token), {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
  cookieStore.set("cgv_csrf", csrfToken, {
    httpOnly: false,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });

  return NextResponse.json({ ok: true, csrfToken, mustChangePassword: Number(admin.must_change_password) === 1 });
}
