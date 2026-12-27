"use client";

import { useState, type FormEvent } from "react";
import { adminErrorMessage, adminJson } from "./admin-fetch";
import { AdminPageHeader, ErrorBanner } from "./ui";
import { DEFAULT_HOME_NAVBAR, isHomeNavbarConfig, type HomeNavbarConfig } from "@/components/public/navigation";

export function NavbarEditor({ initial }: { initial: HomeNavbarConfig }) {
  const [config, setConfig] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function changeLink(index: number, field: "label" | "href", value: string) {
    setConfig((current) => ({ ...current, links: current.links.map((link, i) => i === index ? { ...link, [field]: value } : link) }));
  }

  function moveLink(index: number, direction: number) {
    setConfig((current) => {
      const links = [...current.links];
      const target = index + direction;
      if (target < 0 || target >= links.length) return current;
      [links[index], links[target]] = [links[target], links[index]];
      return { ...current, links };
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setNotice("");
    const value = JSON.stringify(config);
    if (!isHomeNavbarConfig(config) || value.length > 2000) {
      setError("Controlla le etichette e gli indirizzi. Ogni voce deve avere un indirizzo distinto, interno al sito o HTTP/HTTPS.");
      return;
    }
    setSaving(true);
    try {
      const response = await adminJson("/api/admin/settings", { method: "POST", body: { key: "home_navbar", value } });
      if (!response.ok) throw new Error(await adminErrorMessage(response, "Salvataggio non riuscito."));
      setNotice("Navbar salvata.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Salvataggio non riuscito."); }
    finally { setSaving(false); }
  }

  return <div className="space-y-6">
    <AdminPageHeader eyebrow="Contenuti" title="Navbar del sito" description="Modifica le voci del menu pubblico, il loro ordine e il pulsante di contatto. Le modifiche valgono anche nelle altre pagine del sito." />
    {error && <ErrorBanner>{error}</ErrorBanner>}
    {notice && <p role="status" className="border border-ok/25 bg-ok/10 px-4 py-3 text-sm text-ok">{notice}</p>}
    <form onSubmit={save} className="space-y-5">
      <section className="panel space-y-4 p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Voci del menu</h2>
        {config.links.map((link, index) => <div key={index} className="grid gap-3 border border-line p-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
          <label><span className="field-label">Etichetta</span><input className="field" value={link.label} maxLength={60} required onChange={(event) => changeLink(index, "label", event.target.value)} /></label>
          <label><span className="field-label">Indirizzo</span><input className="field" value={link.href} maxLength={300} placeholder="/page/contatti" required onChange={(event) => changeLink(index, "href", event.target.value)} /></label>
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost" disabled={index === 0} onClick={() => moveLink(index, -1)} aria-label="Sposta su">↑</button>
            <button type="button" className="btn btn-ghost" disabled={index === config.links.length - 1} onClick={() => moveLink(index, 1)} aria-label="Sposta giù">↓</button>
            <button type="button" className="btn btn-ghost text-err" disabled={config.links.length === 1} onClick={() => setConfig((current) => ({ ...current, links: current.links.filter((_, i) => i !== index) }))}>Rimuovi</button>
          </div>
        </div>)}
        <button type="button" className="btn btn-ghost" disabled={config.links.length >= 8} onClick={() => setConfig((current) => ({ ...current, links: [...current.links, { label: "", href: "" }] }))}>Aggiungi voce</button>
      </section>
      <section className="panel space-y-4 p-5 sm:p-6">
        <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={!!config.cta} onChange={(event) => setConfig((current) => ({ ...current, cta: event.target.checked ? { label: "Contatti", mobileLabel: "Partecipa al Comitato", href: "/page/contatti" } : null }))} /> Mostra pulsante di contatto</label>
        {config.cta && <div className="grid gap-3 sm:grid-cols-3">
          {([ ["label", "Etichetta desktop"], ["mobileLabel", "Etichetta mobile"], ["href", "Indirizzo"] ] as const).map(([field, label]) => <label key={field}><span className="field-label">{label}</span><input className="field" value={config.cta?.[field] ?? ""} maxLength={field === "href" ? 300 : 60} required onChange={(event) => setConfig((current) => ({ ...current, cta: current.cta ? { ...current.cta, [field]: event.target.value } : null }))} /></label>)}
        </div>}
      </section>
      <div className="flex flex-wrap gap-3">
        <button disabled={saving} className="btn btn-marker">{saving ? "Salvataggio…" : "Salva navbar"}</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setConfig(DEFAULT_HOME_NAVBAR); setNotice(""); setError(""); }}>Ripristina voci iniziali</button>
      </div>
    </form>
  </div>;
}
