import { NextResponse } from "next/server";
import { qFirst } from "@/lib/db";
import { requireCache } from "@/lib/cache";
import { requireR2 } from "@/lib/r2";

export async function GET() {
  const status: Record<string, "ok" | "error"> = { d1: "error", kv: "error", r2: "error" };

  try {
    await qFirst("SELECT 1 AS ok");
    status.d1 = "ok";
  } catch {
    status.d1 = "error";
  }

  try {
    const kv = await requireCache();
    if (!kv) throw new Error("KV non disponibile");
    await kv.put("health:check", "ok");
    status.kv = "ok";
  } catch {
    status.kv = "error";
  }

  try {
    const bucket = await requireR2();
    await bucket.list({ limit: 1 });
    status.r2 = "ok";
  } catch {
    status.r2 = "error";
  }

  const healthy = Object.values(status).every((v) => v === "ok");
  return NextResponse.json({ healthy, services: status }, { status: healthy ? 200 : 503 });
}
