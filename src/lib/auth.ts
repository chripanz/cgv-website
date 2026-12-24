import { q, qFirst, qRun } from "./db";
import type { Admin, Session } from "@/types";
import bcrypt from "bcryptjs";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 ore
const SESSION_COOKIE = "cgv_session";
const CSRF_COOKIE = "cgv_csrf";
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCK_WINDOW_MS = 15 * 60 * 1000; // 15 min

export { SESSION_COOKIE, CSRF_COOKIE };

export function makeSessionId() {
  return crypto.randomUUID();
}

function bytesToHex(buf: Uint8Array): string {
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function makeToken() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
}

export function makeCsrfToken() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
}

/** Costruisce il valore del cookie di sessione: sessionId.token */
export function buildSessionCookieValue(sessionId: string, token: string) {
  return `${sessionId}.${token}`;
}

/** Parsa il valore del cookie di sessione. */
export function parseSessionCookieValue(value: string | null): { sessionId: string; token: string } | null {
  if (!value) return null;
  const idx = value.lastIndexOf(".");
  if (idx <= 0 || idx === value.length - 1) return null;
  return { sessionId: value.slice(0, idx), token: value.slice(idx + 1) };
}

/** Crea una sessione per un amministratore. Restituisce { sessionId, token }. */
export async function createSession(adminId: string, ip?: string, userAgent?: string): Promise<{ sessionId: string; token: string }> {
  const sessionId = makeSessionId();
  const token = makeToken();
  const tokenHash = await bcrypt.hash(token, 10);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  await qRun(
    `INSERT INTO sessions (id, admin_id, token_hash, expires_at, created_at, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [sessionId, adminId, tokenHash, expiresAt.toISOString(), now.toISOString(), ip ?? null, userAgent ?? null]
  );
  return { sessionId, token };
}

/** Valida una sessione. Restituisce l'amministratore se valida. */
export async function validateSession(sessionId: string, token: string): Promise<{ admin: Admin; session: Session } | null> {
  const session = await qFirst<Session>(`SELECT * FROM sessions WHERE id = ?`, [sessionId]);
  if (!session) return null;
  const now = new Date();
  if (new Date(session.expires_at) <= now) return null;
  const admin = await qFirst<Admin>(`SELECT * FROM admins WHERE id = ? AND is_active = 1`, [session.admin_id]);
  if (!admin) return null;
  const ok = await bcrypt.compare(token, session.token_hash);
  if (!ok) return null;
  return { admin, session };
}

/** Invalida una sessione (logout). */
export async function invalidateSession(sessionId: string): Promise<void> {
  await qRun(`DELETE FROM sessions WHERE id = ?`, [sessionId]);
}

/** Rimuove tutte le sessioni scadute. */
export async function cleanupSessions(): Promise<void> {
  await qRun(`DELETE FROM sessions WHERE expires_at < ?`, [new Date().toISOString()]);
}

/** CSRF double-submit: confronta header e cookie in modo temporizzante-sicuro. */
export function validateCsrfToken(headerToken: string | null, cookieToken: string | null): boolean {
  if (!headerToken || !cookieToken) return false;
  if (headerToken.length !== cookieToken.length) return false;
  let diff = 0;
  for (let i = 0; i < headerToken.length; i++) {
    diff |= headerToken.charCodeAt(i) ^ cookieToken.charCodeAt(i);
  }
  return diff === 0;
}

/** Rate limiting login per IP. */
export async function checkLoginRateLimit(ip: string): Promise<{ allowed: boolean; lockedUntil: string | null }> {
  const attempt = await qFirst<{ attempts: number; locked_until: string | null }>(
    `SELECT attempts, locked_until FROM login_attempts WHERE ip = ?`,
    [ip]
  );
  const now = new Date();
  if (attempt && attempt.locked_until && new Date(attempt.locked_until) > now) {
    return { allowed: false, lockedUntil: attempt.locked_until };
  }
  return { allowed: true, lockedUntil: null };
}

/** Registra un tentativo di login fallito. */
export async function recordFailedLogin(ip: string): Promise<void> {
  const now = new Date();
  const existing = await qFirst<{ attempts: number }>(`SELECT attempts FROM login_attempts WHERE ip = ?`, [ip]);
  const attempts = (existing?.attempts ?? 0) + 1;
  let lockedUntil: string | null = null;
  if (attempts >= LOGIN_MAX_ATTEMPTS) {
    lockedUntil = new Date(now.getTime() + LOGIN_LOCK_WINDOW_MS).toISOString();
  }
  if (existing) {
    await qRun(`UPDATE login_attempts SET attempts = ?, locked_until = ?, updated_at = ? WHERE ip = ?`, [
      attempts,
      lockedUntil,
      now.toISOString(),
      ip,
    ]);
  } else {
    await qRun(`INSERT INTO login_attempts (ip, attempts, locked_until, updated_at) VALUES (?, ?, ?, ?)`, [
      ip,
      attempts,
      lockedUntil,
      now.toISOString(),
    ]);
  }
}

/** Resetta il rate limiting dopo un login riuscito. */
export async function resetLoginRateLimit(ip: string): Promise<void> {
  await qRun(`DELETE FROM login_attempts WHERE ip = ?`, [ip]);
}

/** Hash password con bcrypt (salt generato automaticamente per password). */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(plain, hash);
}

/** Estrae e valida l'amministratore dalla richiesta (cookie di sessione). */
export async function getAdminFromRequest(
  cookies: { get: (name: string) => { value: string } | undefined }
): Promise<{ admin: Admin; session: Session } | null> {
  const cookie = cookies.get(SESSION_COOKIE);
  const parsed = parseSessionCookieValue(cookie?.value ?? null);
  if (!parsed) return null;
  return await validateSession(parsed.sessionId, parsed.token);
}
