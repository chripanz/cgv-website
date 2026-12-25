import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/route-auth";
import { q, qFirst, qRun } from "@/lib/db";
import { logAdminAction } from "@/lib/logging";
import { rebuildPublicCache } from "@/lib/cache-rebuild";
import { r2Put, r2Delete } from "@/lib/r2";

const MAX_UPLOAD = 25 * 1024 * 1024;
const MAX_MULTIPART_OVERHEAD = 128 * 1024;
const MAX_REQUEST_BODY = MAX_UPLOAD + MAX_MULTIPART_OVERHEAD;

async function readBoundedRequestBody(request: Request): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!request.body) return null;
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const length = Number(declaredLength);
    if (!Number.isSafeInteger(length) || length < 0 || length > MAX_REQUEST_BODY) {
      throw new RangeError("Request body oltre il limite consentito.");
    }
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_REQUEST_BODY) {
        await reader.cancel();
        throw new RangeError("Request body oltre il limite consentito.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

function isPdf(bytes: Uint8Array): boolean {
  return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
}
function safeImageType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length > 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const requestedKind = new URL(request.url).searchParams.get("kind") ?? "verbale";
  if (!["verbale", "file", "immagine"].includes(requestedKind)) return NextResponse.json({ error: "Tipo archivio non valido." }, { status: 400 });
  const rows = await q<any>(`SELECT * FROM media WHERE kind = ? ORDER BY uploaded_at DESC`, [requestedKind]);
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  let admin: any;
  let ip: string;
  try {
    ({ admin, ip } = await assertAdmin(request, true));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  let file: File | null;
  let formData: FormData;
  try {
    const body = await readBoundedRequestBody(request);
    if (!body) return NextResponse.json({ error: "Corpo della richiesta mancante." }, { status: 400 });
    const boundedRequest = new Request(request.url, {
      method: request.method,
      headers: request.headers,
      body,
    });
    formData = await boundedRequest.formData();
    const candidate = formData.get("file");
    file = typeof File !== "undefined" && candidate instanceof File ? candidate : null;
  } catch (error) {
    if (error instanceof RangeError) {
      return NextResponse.json({ error: "La richiesta supera il limite consentito di 25 MB." }, { status: 413 });
    }
    return NextResponse.json({ error: "Richiesta di upload non valida." }, { status: 400 });
  }
  if (!file || file.size === 0) return NextResponse.json({ error: "File richiesto." }, { status: 400 });
  if (file.size > MAX_UPLOAD) return NextResponse.json({ error: "Il file supera il limite di 25 MB." }, { status: 413 });

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const kind = String(formData.get("kind") ?? "verbale");
  const variableName = String(formData.get("variable_name") ?? "").trim();
  if (!["verbale", "file", "immagine"].includes(kind)) return NextResponse.json({ error: "Tipo di file non valido." }, { status: 400 });
  if (!title || title.length > 120) {
    return NextResponse.json({ error: "Inserisci un titolo di massimo 120 caratteri." }, { status: 400 });
  }
  if (description.length > 320) {
    return NextResponse.json({ error: "La descrizione può contenere al massimo 320 caratteri." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  let mimeType = file.type || "application/octet-stream";
  if ((kind === "verbale" || kind === "file") && isPdf(bytes)) mimeType = "application/pdf";
  else if (kind === "verbale") return NextResponse.json({ error: "I verbali devono essere file PDF validi." }, { status: 415 });
  else if (kind === "immagine") {
    const detectedType = safeImageType(bytes);
    if (!detectedType) return NextResponse.json({ error: "Immagine non valida. Sono supportati JPG, PNG e WebP." }, { status: 415 });
    mimeType = detectedType;
  }
  if (kind === "file" && (!/^[A-Za-z][A-Za-z0-9_]{0,49}$/.test(variableName))) return NextResponse.json({ error: "Per richiamare il file con {file_nome.link} inserisci un nome variabile semplice, senza spazi." }, { status: 400 });
  if (kind === "file" && await qFirst(`SELECT id FROM media WHERE variable_name = ?`, [variableName])) return NextResponse.json({ error: "Questo nome variabile è già usato da un altro file." }, { status: 409 });
  const r2Key = `media/${crypto.randomUUID()}`;
  let stored = false;
  try {
    await r2Put(r2Key, bytes, mimeType);
    stored = true;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await qRun(
      `INSERT INTO media (id, title, description, kind, variable_name, filename, r2_key, mime_type, size, uploaded_by_admin_id, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, title, description || null, kind, kind === "file" ? variableName : null, file.name.slice(0, 255), r2Key, mimeType, file.size, admin.id, now]
    );
    await logAdminAction({
      adminId: admin.id,
      action: "upload",
      targetType: "media",
      targetId: id,
      details: { title, filename: file.name.slice(0, 255), size: file.size, mime_type: mimeType, kind },
      ip,
    });
    await rebuildPublicCache({ adminId: admin.id, ip });
    return NextResponse.json({ ok: true, id, title, filename: file.name, kind }, { status: 201 });
  } catch (err) {
    console.error("Media upload failed", err);
    if (stored) await r2Delete(r2Key).catch(() => undefined);
    return NextResponse.json({ error: "Upload fallito. Verifica la connessione e riprova." }, { status: 500 });
  }
}
