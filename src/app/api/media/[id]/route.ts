import { NextResponse } from "next/server";
import { qFirst } from "@/lib/db";
import { requireR2 } from "@/lib/r2";

export const dynamic = "force-dynamic";

/**
 * Download pubblico dei documenti caricati su R2.
 * Legge solo i metadati del file richiesto: non carica lo snapshot pubblico intero.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let media: { r2_key: string; mime_type: string; filename: string; kind: string } | null;
  try {
    media = await qFirst<{ r2_key: string; mime_type: string; filename: string; kind: string }>(`SELECT r2_key, mime_type, filename, kind FROM media WHERE id = ?`, [id]);
  } catch {
    return NextResponse.json({ error: "Archivio file non disponibile al momento." }, { status: 503 });
  }
  if (!media) {
    return NextResponse.json({ error: "File non trovato." }, { status: 404 });
  }

  try {
    const bucket = await requireR2();
    const object = await bucket.get(media.r2_key);
    if (!object) {
      return NextResponse.json({ error: "File non trovato." }, { status: 404 });
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      media.mime_type ||
        object.httpMetadata?.contentType ||
        "application/octet-stream",
    );
    headers.set(
      "Content-Disposition",
      `${media.kind === "immagine" ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(media.filename)}`,
    );
    if (object.size) headers.set("Content-Length", String(object.size));
    headers.set("Cache-Control", "public, max-age=3600");
    headers.set("X-Content-Type-Options", "nosniff");

    return new Response(object.body, { status: 200, headers });
  } catch {
    return NextResponse.json(
      { error: "Archivio file non disponibile al momento." },
      { status: 503 },
    );
  }
}
