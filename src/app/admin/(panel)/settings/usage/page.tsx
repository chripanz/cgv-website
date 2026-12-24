import Link from "next/link";
import { q } from "@/lib/db";
import { SITE_SETTING_CATALOG } from "@/lib/setting-catalog";
import { AdminPageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function SettingsUsagePage() {
  const [settings, files] = await Promise.all([
    q<{ key: string; value: string | null }>(`SELECT key, value FROM settings ORDER BY key`),
    q<{ variable_name: string; title: string | null; description: string | null }>(`SELECT variable_name, title, description FROM media WHERE kind = 'file' AND variable_name IS NOT NULL ORDER BY variable_name`).catch(() => []),
  ]);
  const values = new Map(settings.map((item) => [item.key, item.value ?? ""]));
  const knownKeys = new Set<string>(SITE_SETTING_CATALOG.map((item) => item.key));
  const custom = settings.filter((item) => !knownKeys.has(item.key) && !item.key.startsWith("file_"));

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
            <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-fog">Dove vengono usate</p><p className="text-sm leading-5 text-mist">{item.usage}</p></div>
          </article>;
        })}
      </div>
    </div>
    {custom.length > 0 && <section className="panel p-5">
      <h2 className="font-semibold text-paper">Chiavi personalizzate</h2>
      <p className="mt-1 text-sm text-mist">Queste chiavi agiscono nei testi di pagine e news dove compare il segnaposto corrispondente, ad esempio <code>{"{nome_chiave}"}</code>.</p>
      <ul className="mt-4 divide-y divide-line">{custom.map((item) => <li key={item.key} className="grid gap-1 py-3 sm:grid-cols-[220px_1fr]"><code className="break-all text-xs text-accent">{item.key}</code><span className="break-words text-sm text-paper">{item.value || "(vuoto)"}</span></li>)}</ul>
    </section>}
    {files.length > 0 && <section className="panel p-5">
      <h2 className="font-semibold text-paper">File richiamabili</h2>
      <p className="mt-1 text-sm text-mist">Questi segnaposto vengono generati dai file caricati e sono disponibili nei testi delle pagine e delle news.</p>
      <div className="mt-4 divide-y divide-line">{files.map((file) => <div key={file.variable_name} className="grid gap-2 py-3 sm:grid-cols-[220px_1fr]"><code className="break-all text-xs text-accent">file_{file.variable_name}</code><div className="text-sm text-mist"><p>{file.title || "File"} — {file.description || "senza descrizione"}</p><p className="mt-1 font-mono text-[11px]">{"{file_"}{file.variable_name}{".link}"} · {"{file_"}{file.variable_name}{".nome}"} · {"{file_"}{file.variable_name}{".desc}"}</p></div></div>)}</div>
    </section>}
  </div>;
}
