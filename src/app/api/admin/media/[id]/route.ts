import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { r2Delete } from "@/lib/r2";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  const media = await qFirst<any>(`SELECT * FROM media WHERE id = ?`, [id]);
  if (!media) return NextResponse.json({ error: "Non trovato." }, { status: 404 });

  try {
    await r2Delete(media.r2_key);
  } catch {
    // L'eliminazione dei metadati prosegue comunque; l'oggetto R2 orfano
    // potrà essere rimosso con una pulizia successiva.
  }

  await qRun(`DELETE FROM media WHERE id = ?`, [id]);
  await logAdminAction({
    adminId: admin.id,
    action: "delete_file",
    targetType: "media",
    targetId: id,
    details: { filename: media.filename, r2_key: media.r2_key },
    ip,
  });
  await rebuildPublicCache({ adminId: admin.id, ip });
  return NextResponse.json({ ok: true });
}
