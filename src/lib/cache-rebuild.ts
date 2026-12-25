import { q } from "./db";
import { publishSnapshot, reserveSnapshotVersion } from "./cache";
import { logAdminAction } from "./logging";
import type { Content, NewsArticle, Person, Setting, Media, PersonRole } from "@/types";

/**
 * Ricostruzione completa della cache pubblica da D1.
 * Viene chiamata sia dalla route /api/cache/rebuild sia dopo ogni salvataggio
 * di contenuto/news pubblicato.
 */
export async function rebuildPublicCache(params: {
  adminId: string;
  ip: string;
}): Promise<{ version: number; ok: boolean; error?: string; counts?: Record<string, number> }> {
  let version = 0;
  try {
    // Reserve before reading D1. A slower earlier rebuild cannot replace a
    // newer snapshot because CachePublisher only accepts increasing versions.
    version = await reserveSnapshotVersion();
    const contents = await q<Content>(`SELECT * FROM contents WHERE status = 'published' ORDER BY updated_at DESC`);
    const news = await q<NewsArticle>(`SELECT * FROM news_articles WHERE status = 'published' ORDER BY updated_at DESC`);
    const people = await q<Person>(`SELECT * FROM people WHERE is_active = 1 ORDER BY order_index ASC, name ASC`);
    const people_roles = await q<PersonRole>(`SELECT role_key, label, order_index FROM people_roles ORDER BY order_index ASC, label ASC`);
    const settings = await q<Setting>(`SELECT * FROM settings`);
    const media = await q<Media>(`SELECT * FROM media ORDER BY uploaded_at DESC`);

    const fileSettings = media.flatMap((item) => item.kind === "file" && item.variable_name ? [
      { key: `file_${item.variable_name}.link`, value: `/api/media/${item.id}`, updated_at: item.uploaded_at },
      { key: `file_${item.variable_name}.nome`, value: item.title ?? item.filename, updated_at: item.uploaded_at },
      { key: `file_${item.variable_name}.desc`, value: item.description ?? "", updated_at: item.uploaded_at },
    ] : []);
    const snapshot = {
      contents,
      news,
      people,
      people_roles,
      settings: [...settings, ...fileSettings],
      media: media.map(({ id, title, description, kind, variable_name, filename, r2_key, mime_type, size, uploaded_at }) => ({
        id,
        title,
        description,
        kind,
        variable_name,
        filename,
        r2_key,
        mime_type,
        size,
        uploaded_at,
      })),
      rebuilt_at: new Date().toISOString(),
    };

    const published = await publishSnapshot(version, snapshot);

    await logAdminAction({
      adminId: params.adminId,
      action: "publish",
      targetType: "cache",
      targetId: String(version),
      details: {
        contents: contents.length,
        news: news.length,
        people: people.length,
        media: media.length,
        superseded: !published,
      },
      ip: params.ip,
    });

    return {
      version,
      ok: true,
      counts: { contents: contents.length, news: news.length, people: people.length, media: media.length },
    };
  } catch (err: any) {
    await logAdminAction({
      adminId: params.adminId,
      action: "publish",
      targetType: "cache",
      details: { success: false, error: err?.message ?? String(err) },
      ip: params.ip,
    });
    return { version, ok: false, error: err?.message ?? String(err) };
  }
}
