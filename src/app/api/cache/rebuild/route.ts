import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { rebuildPublicCache } from "@/lib/cache-rebuild";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown";
  let admin;
  try {
    ({ admin } = await assertAdmin(request, true));
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Non autorizzato." }, { status: err.status ?? 401 });
  }

  const result = await rebuildPublicCache({ adminId: admin.id, ip });
  if (!result.ok) {
    return NextResponse.json({ error: "Ricostruzione cache fallita.", detail: result.error }, { status: 500 });
  }
  return NextResponse.json({ ok: true, version: result.version, active: true, counts: result.counts });
}
