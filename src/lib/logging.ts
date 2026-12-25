import { q, qRun } from "./db";
import type { AdminLog } from "@/types";

/** Scrive un log di operazione amministrativa. */
export async function logAdminAction(params: {
  adminId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown> | null;
  ip?: string | null;
}): Promise<void> {
  await qRun(
    `INSERT INTO admin_logs (id, admin_id, action, target_type, target_id, details, ip, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      crypto.randomUUID(),
      params.adminId ?? null,
      params.action,
      params.targetType,
      params.targetId ?? null,
      params.details ? JSON.stringify(params.details) : null,
      params.ip ?? null,
      new Date().toISOString(),
    ]
  );
}

/** Recupera gli ultimi log amministrativi. */
export async function getAdminLogs(limit = 100): Promise<AdminLog[]> {
  const boundedLimit = Number.isSafeInteger(limit) ? Math.min(200, Math.max(1, limit)) : 100;
  return await q<AdminLog>(
    `SELECT * FROM admin_logs ORDER BY created_at DESC LIMIT ?`,
    [boundedLimit]
  );
}
