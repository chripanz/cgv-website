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
  getTrustedClientIp,
  makeAccountRateLimitKey,
  isLegacyPublicAdminCredential,
  LEGACY_DUMMY_HASH,
  SESSION_COOKIE,
  CSRF_COOKIE,
} from "@/lib/auth";
import { qFirst, isDbAvailable } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { readJsonObject } from "@/lib/input-validation";

export async function POST(request: Request) {
  // Se D1 non è disponibile, il login non può essere eseguito:
  // risposta pulita 503 invece di un crash non gestito.
  if (!(await isDbAvailable())) {
    return NextResponse.json(
      { error: "Database non disponibile. Il servizio admin è temporaneamente inaccessibile." },
      { status: 503 }
    );
  }

  const ip = getTrustedClientIp(request);
  const isSecure = process.env.NODE_ENV === "production";

  const rateLimit = await checkLoginRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Troppi tentativi di login. Riprova più tardi." },
      { status: 429 }
    );
  }

  const parsed = await readJsonObject(request, 8 * 1024);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  const body = parsed.value as { username?: string; password?: string };
  const { username, password } = body;
  if (typeof username !== "string" || !/^[A-Za-z0-9._-]{3,64}$/.test(username) || typeof password !== "string" || password.length < 1 || password.length > 256) {
    await recordFailedLogin(ip);
    return NextResponse.json({ error: "Username e password richiesti." }, { status: 400 });
  }

  const accountRateKey = await makeAccountRateLimitKey(username);
  const accountRateLimit = await checkLoginRateLimit(accountRateKey);
  if (!accountRateLimit.allowed) {
    return NextResponse.json({ error: "Troppi tentativi di login. Riprova più tardi." }, { status: 429 });
  }

  let admin: any;
  try {
    admin = await qFirst<any>(`SELECT * FROM admins WHERE username = ? AND is_active = 1`, [username]);
  } catch {
    return NextResponse.json({ error: "Servizio di autenticazione temporaneamente non disponibile." }, { status: 503 });
  }
  // Always spend bcrypt work, including for missing users, so usernames cannot
  // be enumerated by the fast path. The historical seed hash is explicitly denied.
  const passwordMatches = await comparePassword(password, admin?.password_hash ?? LEGACY_DUMMY_HASH);
  if (!admin || isLegacyPublicAdminCredential(password, admin.password_hash) || !passwordMatches) {
    await recordFailedLogin(ip);
    if (admin) await recordFailedLogin(accountRateKey);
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
  await resetLoginRateLimit(accountRateKey);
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
  cookieStore.set(SESSION_COOKIE, buildSessionCookieValue(sessionId, token), {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
  cookieStore.set(CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });

  return NextResponse.json({ ok: true, csrfToken, mustChangePassword: Number(admin.must_change_password) === 1 });
}
