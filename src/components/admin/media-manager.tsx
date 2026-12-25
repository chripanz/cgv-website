"use client";

import { useEffect, useState } from "react";
import { adminErrorMessage, adminJson } from "@/components/admin/admin-fetch";
import { DeleteButton } from "@/components/admin/delete-button";
import { AdminPageHeader, EmptyState, ErrorBanner, LoadingState } from "@/components/admin/ui";
import { ArrowUpRight, FileTextIcon } from "@/components/public/icons";
import type { Media } from "@/types";

type MediaKind = "verbale" | "file";

function sizeLabel(size: number) {
  if (!size) return "—";
  return size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;
}

export function MediaManager({ kind }: { kind: MediaKind }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const isVerbale = kind === "verbale";

  async function load() {
    try {
      const response = await adminJson<Media[]>(`/api/admin/media?kind=${kind}`);
      if (!response.ok) throw new Error("Archivio non disponibile. Applica la migrazione locale del database e riprova.");
      setItems(await response.json());
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Caricamento non riuscito."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [kind]);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice(""); setUploading(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const csrfCookie = process.env.NODE_ENV === "production" ? "__Host-cgv_csrf" : "cgv_csrf";
    const token = document.cookie.match(new RegExp(`(?:^|; )${csrfCookie}=([^;]+)`))?.[1];
    try {
      const response = await fetch("/api/admin/media", { method: "POST", headers: token ? { "x-csrf-token": decodeURIComponent(token) } : undefined, body: data });
      if (!response.ok) { throw new Error(await adminErrorMessage(response, "Caricamento non riuscito.")); }
      setNotice("File caricato."); form.reset(); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Caricamento non riuscito."); }
    finally { setUploading(false); }
  }

  return <div className="space-y-7">
    <AdminPageHeader eyebrow="Archivio" title={isVerbale ? "Verbali" : "File richiamabili"} description={isVerbale ? "Carica i PDF dei verbali, che saranno mostrati nella pagina pubblica Verbali." : "Carica documenti da richiamare nei testi delle pagine e delle news con chiavi personalizzate."} />
    {(error || notice) && <div>{error && <ErrorBanner>{error}</ErrorBanner>}{notice && <p role="status" className="mt-3 border border-ok/25 bg-ok/10 px-4 py-3 text-sm text-ok">{notice}</p>}</div>}
    <section className="panel grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,430px)] lg:items-end">
      <div><p className="eyebrow">Nuovo caricamento</p><h2 className="mt-3 text-xl font-semibold">{isVerbale ? "Aggiungi un verbale" : "Aggiungi un file"}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-mist">{isVerbale ? "Sono accettati PDF. Titolo e descrizione compariranno nell’archivio pubblico." : <>Dai al file un nome variabile, per esempio <code>statuto2026</code>. Potrai usare <code>{"{file_statuto2026.link}"}</code>, <code>{"{file_statuto2026.nome}"}</code> e <code>{"{file_statuto2026.desc}"}</code>.</>}</p></div>
      <form onSubmit={upload} className="grid gap-3">
        <input type="hidden" name="kind" value={kind} />
        <div><label className="field-label" htmlFor={`${kind}-title`}>Titolo visibile</label><input id={`${kind}-title`} name="title" required maxLength={120} className="field" /></div>
        {!isVerbale && <div><label className="field-label" htmlFor="file-variable">Nome variabile</label><input id="file-variable" name="variable_name" required pattern="[A-Za-z][A-Za-z0-9_]{0,49}" title="Inizia con una lettera e usa solo lettere, numeri e underscore" placeholder="es. statuto2026" className="field font-mono text-sm" /></div>}
        <div><label className="field-label" htmlFor={`${kind}-description`}>Descrizione (facoltativa)</label><textarea id={`${kind}-description`} name="description" maxLength={320} rows={2} className="field" /></div>
        <div><label className="field-label" htmlFor={`${kind}-upload`}>{isVerbale ? "PDF del verbale" : "Documento"}</label><input id={`${kind}-upload`} type="file" name="file" required accept={isVerbale ? "application/pdf,.pdf" : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt"} className="block w-full border border-line bg-night/50 text-sm text-mist file:mr-3 file:border-0 file:bg-surface-2 file:px-3 file:py-2 file:text-xs" /></div>
        <button type="submit" disabled={uploading} className="btn btn-marker">{uploading ? "Caricamento…" : isVerbale ? "Aggiungi verbale" : "Aggiungi file"}</button>
      </form>
    </section>
    {loading ? <LoadingState label="Caricamento archivio…" /> : items.length === 0 ? <EmptyState icon={<FileTextIcon className="h-5 w-5" />} title={isVerbale ? "Nessun verbale" : "Nessun file"} description={isVerbale ? "I verbali caricati compariranno qui e nella pagina pubblica dedicata." : "I file caricati compariranno qui e potranno essere inseriti nelle pagine e nelle notizie."} /> : <section className="panel overflow-hidden"><div className="border-b border-line px-5 py-3 text-xs text-fog">{items.length} {isVerbale ? "verbali" : "file"}</div><div className="divide-y divide-line">{items.map((item) => <div key={item.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_100px_auto] sm:items-center"><div className="min-w-0"><p className="truncate font-semibold text-paper">{item.title || item.filename}</p>{item.description && <p className="mt-1 text-sm text-mist">{item.description}</p>}<p className="mt-1 font-mono text-[11px] text-fog">{item.filename} · {sizeLabel(item.size)}</p>{item.variable_name && <p className="mt-1 font-mono text-[11px] text-accent">{"{file_"}{item.variable_name}{".link}"} · {"{file_"}{item.variable_name}{".nome}"} · {"{file_"}{item.variable_name}{".desc}"}</p>}</div><time className="text-xs text-fog">{item.uploaded_at ? new Date(item.uploaded_at).toLocaleDateString("it-IT") : "—"}</time><div className="flex justify-end gap-2"><a href={`/api/media/${item.id}`} target="_blank" rel="noopener noreferrer" aria-label="Apri file" className="btn btn-ghost px-3"><ArrowUpRight className="h-4 w-4" /></a><DeleteButton url={`/api/admin/media/${item.id}`} onDeleted={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} /></div></div>)}</div></section>}
  </div>;
}
