import Link from "next/link";
import { q } from "@/lib/db";
import { SITE_SETTING_CATALOG } from "@/lib/setting-catalog";
import { AdminPageHeader } from "@/components/admin/ui";
import { SettingUsagePreview, type SettingPreviewUse } from "@/components/admin/setting-usage-preview";

export const dynamic = "force-dynamic";

export default async function SettingsUsagePage() {
  const [settings, files, contents, news] = await Promise.all([
    q<{ key: string; value: string | null }>(`SELECT key, value FROM settings ORDER BY key`),
    q<{ id: string; variable_name: string; title: string | null; description: string | null }>(`SELECT id, variable_name, title, description FROM media WHERE kind = 'file' AND variable_name IS NOT NULL ORDER BY variable_name`).catch(() => []),
    q<{ slug: string; title: string; body: string | null; status: string }>(`SELECT slug, title, body, status FROM contents`),
    q<{ slug: string; title: string; content: string; status: string }>(`SELECT slug, title, content, status FROM news_articles`),
  ]);
  const values = new Map(settings.map((item) => [item.key, item.value ?? ""]));
  const knownKeys = new Set<string>(SITE_SETTING_CATALOG.map((item) => item.key));
  const custom = settings.filter((item) => !knownKeys.has(item.key) && !item.key.startsWith("file_"));
  function contentUses(token: string): SettingPreviewUse[] {
    const uses: SettingPreviewUse[] = [];
    for (const page of contents) if (page.status === "published" && `${page.title}\n${page.body ?? ""}`.includes(token)) uses.push({ href: `/page/${encodeURIComponent(page.slug)}`, label: page.title });
    for (const article of news) if (article.status === "published" && `${article.title}\n${article.content}`.includes(token)) uses.push({ href: `/news/${encodeURIComponent(article.slug)}`, label: article.title });
    return [...new Map(uses.map((use) => [use.href, use])).values()];
  }
  function settingUses(key: string): SettingPreviewUse[] {
    const direct: Record<string, SettingPreviewUse[]> = {
      cgv_email: [{ href: "/page/contatti", label: "Contatti e footer" }, { href: "/", label: "Footer della homepage" }],
      cgv_site_name: [{ href: "/", label: "Footer della homepage" }],
      cgv_address: [{ href: "/", label: "Homepage" }],
      social_facebook: [{ href: "/", label: "Footer della homepage" }],
      social_instagram: [{ href: "/", label: "Footer della homepage" }],
      cgv_statuto_url: [{ href: "/page/chi-siamo", label: "Chi siamo e footer" }],
      mercatino_stato: [{ href: "/page/mercatino", label: "Mercatino libri" }, { href: "/", label: "Homepage" }],
      mercatino_link_calendario: [{ href: "/page/mercatino", label: "Mercatino libri" }, { href: "/", label: "Risorse in homepage" }],
    };
    if (direct[key]) return [...new Map([...direct[key], ...contentUses(`{${key}}`)].map((use) => [use.href, use])).values()];
    if (key.startsWith("home_")) return [...new Map([{ href: "/", label: "Homepage" }, ...contentUses(`{${key}}`)].map((use) => [use.href, use])).values()];
    if (key.startsWith("scuola_") || key.startsWith("libri_")) return [...new Map([{ href: "/", label: "Risorse nel sito" }, ...contentUses(`{${key}}`)].map((use) => [use.href, use])).values()];
    return contentUses(`{${key}}`);
  }

  return <div className="space-y-7">
    <AdminPageHeader eyebrow="Sistema" title="Utilizzo delle impostazioni" description="Dove vengono usate le chiavi del sito, con valore attivo e predefinito.">
      <Link href="/admin/settings" className="btn btn-ghost">Torna alle impostazioni</Link>
    </AdminPageHeader>
    <div className="panel overflow-hidden">
      <div className="border-b border-line px-5 py-4"><h2 className="font-semibold text-paper">Impostazioni del sito</h2><p className="mt-1 text-sm text-mist">Un valore vuoto usa il predefinito indicato qui sotto, quando è disponibile.</p></div>
      <div className="divide-y divide-line">
        {SITE_SETTING_CATALOG.map((item) => {
          const current = values.get(item.key);
          const active = current?.trim() ? current : item.fallback;
          return <article key={item.key} className="grid gap-3 px-5 py-4 lg:grid-cols-[220px_1fr_1fr_1.2fr]">
            <code className="break-all text-xs font-semibold text-accent">{item.key}</code>
            <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-fog">Valore in uso</p><p className="break-words text-sm text-paper">{active}</p></div>
            <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-fog">Predefinito</p><p className="break-words text-sm text-mist">{item.fallback}</p></div>
            <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-fog">Dove vengono usate</p><p className="mb-2 text-sm leading-5 text-mist">{item.usage}</p><SettingUsagePreview settingKey={item.key} value={active === "(non mostrato)" ? "" : active} uses={settingUses(item.key)} /></div>
          </article>;
        })}
      </div>
    </div>
    {custom.length > 0 && <section className="panel p-5">
      <h2 className="font-semibold text-paper">Chiavi personalizzate</h2>
      <p className="mt-1 text-sm text-mist">Queste chiavi agiscono nei testi di pagine e news dove compare il segnaposto corrispondente, ad esempio <code>{"{nome_chiave}"}</code>.</p>
      <ul className="mt-4 divide-y divide-line">{custom.map((item) => <li key={item.key} className="grid gap-2 py-3 sm:grid-cols-[220px_1fr_auto] sm:items-center"><code className="break-all text-xs text-accent">{item.key}</code><span className="break-words text-sm text-paper">{item.value || "(vuoto)"}</span><SettingUsagePreview settingKey={item.key} value={item.value ?? ""} uses={contentUses(`{${item.key}}`)} /></li>)}</ul>
    </section>}
    {files.length > 0 && <section className="panel p-5">
      <h2 className="font-semibold text-paper">File richiamabili</h2>
      <p className="mt-1 text-sm text-mist">Questi segnaposto vengono generati dai file caricati e sono disponibili nei testi delle pagine e delle news.</p>
      <div className="mt-4 divide-y divide-line">{files.map((file) => <div key={file.variable_name} className="grid gap-3 py-4 sm:grid-cols-[220px_1fr]"><code className="break-all text-xs text-accent">file_{file.variable_name}</code><div className="grid gap-3 lg:grid-cols-3"><div><p className="font-mono text-[11px] text-mist">{"{file_"}{file.variable_name}{".link}"}</p><p className="mt-1 text-xs text-fog">Collegamento al documento</p><div className="mt-2"><SettingUsagePreview settingKey={`file_${file.variable_name}.link`} value={`/api/media/${file.id}`} uses={contentUses(`{file_${file.variable_name}.link}`)} /></div></div><div><p className="font-mono text-[11px] text-mist">{"{file_"}{file.variable_name}{".nome}"}</p><p className="mt-1 text-xs text-fog">{file.title || "File"}</p><div className="mt-2"><SettingUsagePreview settingKey={`file_${file.variable_name}.nome`} value={file.title || "File"} uses={contentUses(`{file_${file.variable_name}.nome}`)} /></div></div><div><p className="font-mono text-[11px] text-mist">{"{file_"}{file.variable_name}{".desc}"}</p><p className="mt-1 text-xs text-fog">{file.description || "(vuoto)"}</p><div className="mt-2"><SettingUsagePreview settingKey={`file_${file.variable_name}.desc`} value={file.description || ""} uses={contentUses(`{file_${file.variable_name}.desc}`)} /></div></div></div></div>)}</div>
    </section>}
  </div>;
}
