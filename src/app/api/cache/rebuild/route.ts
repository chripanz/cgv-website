import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { getTrustedClientIp } from "@/lib/auth";

export async function POST(request: Request) {
  const ip = getTrustedClientIp(request);
  let admin;
  try {
    ({ admin } = await assertAdmin(request, true));
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Non autorizzato." }, { status: err.status ?? 401 });
  }

  const result = await rebuildPublicCache({ adminId: admin.id, ip });
  if (!result.ok) {
    return NextResponse.json({ error: "Ricostruzione cache fallita." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, version: result.version, active: true, counts: result.counts });
}
