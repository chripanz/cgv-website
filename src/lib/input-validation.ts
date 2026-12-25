export type JsonObjectResult =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; status: 400 | 413; error: string };

/** Read bounded JSON request bodies before parsing or allocating the full payload. */
export async function readJsonObject(request: Request, maxBytes = 256 * 1024): Promise<JsonObjectResult> {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return { ok: false, status: 400, error: "Corpo richiesta non valido." };
  }
  const declared = request.headers.get("content-length");
  if (declared && Number(declared) > maxBytes) return { ok: false, status: 413, error: "Richiesta troppo grande." };
  if (!request.body) return { ok: false, status: 400, error: "Corpo richiesta non valido." };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413, error: "Richiesta troppo grande." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "Corpo richiesta non valido." };
  }
  try {
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "Corpo richiesta non valido." };
    }
    return { ok: true, value: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: "Corpo richiesta non valido." };
  }
}

export function isSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function isContentStatus(value: unknown): value is "draft" | "pending" | "published" {
  return value === "draft" || value === "pending" || value === "published";
}

export function isSafePhotoUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 500) return false;
  if (value === "") return true;
  if (/^\/api\/media\/[0-9a-f-]{36}$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}
