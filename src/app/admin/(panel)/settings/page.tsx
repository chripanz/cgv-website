"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminJson } from "@/components/admin/admin-fetch";
import {
  AdminPageHeader,
  EmptyState,
  ErrorBanner,
  LoadingState,
} from "@/components/admin/ui";
import { SettingsIcon } from "@/components/public/icons";

const KNOWN_KEYS: { key: string; description: string; example: string }[] = [
  {
    key: "home_hero_title",
    description: "Titolo principale della homepage",
    example: "La scuola cresce quando le famiglie ci sono.",
  },
  {
    key: "home_hero_text",
    description: "Testo introduttivo sotto il titolo principale",
    example: "Il Comitato mette in relazione famiglie e scuola.",
  },
  {
    key: "home_hero_primary_label",
    description: "Testo del pulsante principale della homepage",
    example: "Conosci il Comitato",
  },
  {
    key: "home_hero_secondary_label",
    description: "Testo del collegamento secondario della homepage",
    example: "Partecipa anche tu",
  },
  {
    key: "home_news_title",
    description: "Titolo della sezione notizie in homepage",
    example: "Le notizie, senza perderti nulla.",
  },
  {
    key: "home_news_text",
    description: "Testo introduttivo della sezione notizie",
    example: "Comunicazioni e iniziative per le famiglie.",
  },
  {
    key: "home_about_title",
    description: "Titolo della sezione Chi siamo in homepage",
    example: "Famiglie presenti. Scuola più forte.",
  },
  {
    key: "home_about_text",
    description: "Descrizione del Comitato in homepage",
    example: "Il CGV è un organismo autonomo e indipendente…",
  },
  {
    key: "home_participate_title",
    description: "Titolo dell’invito a partecipare in homepage",
    example: "Anche una mano ogni tanto può fare la differenza.",
  },
  {
    key: "home_participate_text",
    description: "Descrizione dell’invito a partecipare",
    example: "Assemblee e iniziative: c’è spazio per ogni famiglia.",
  },
  {
    key: "home_participate_button",
    description: "Testo del pulsante nella sezione Partecipa",
    example: "Scrivi al CGV",
  },
  {
    key: "cgv_site_name",
    description: "Nome esteso del sito",
    example: "CGV — Comitato Genitori I.T.S. Viganò Merate",
  },
  {
    key: "cgv_email",
    description: "Email ufficiale del Comitato",
    example: "cgviganomerate@gmail.com",
  },
  {
    key: "cgv_address",
    description: "Sede / intestazione",
    example: "I.T.S. Francesco Viganò — Merate",
  },
  {
    key: "social_facebook",
    description: "URL pagina Facebook (vuoto = nascosto)",
    example: "https://facebook.com/…",
  },
  {
    key: "social_instagram",
    description: "URL profilo Instagram (vuoto = nascosto)",
    example: "https://instagram.com/…",
  },
  {
    key: "cgv_statuto_url",
    description: "PDF dello Statuto del CGV",
    example: "https://www.issvigano.edu.it/…/statuto.pdf",
  },
  {
    key: "scuola_registro_url",
    description: "Link di accesso al registro elettronico",
    example: "https://…",
  },
  {
    key: "scuola_calendario_url",
    description: "Calendario scolastico",
    example: "https://…",
  },
  {
    key: "scuola_orario_url",
    description: "Orario scolastico",
    example: "https://…",
  },
  {
    key: "libri_link_listini",
    description: "Elenchi ufficiali libri di testo (ISBN)",
    example: "https://…",
  },
  {
    key: "mercatino_link_calendario",
    description: "Calendario del Mercatino",
    example: "https://…",
  },
  {
    key: "mercatino_stato",
    description: "Stato del Mercatino: «aperto» o «chiuso»",
    example: "aperto",
  },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<
    { key: string; value: string | null; updated_at?: string | null }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ key: "", value: "" });
  const [edits, setEdits] = useState<Record<string, { key: string; value: string }>>({});

  async function loadSettings() {
    try {
      const res = await adminJson("/api/admin/settings", { method: "GET" });
      if (res.ok) {
        const data = await res.json();
        setSettings(Array.isArray(data) ? data : []);
        setEdits(Object.fromEntries((Array.isArray(data) ? data : []).map((row: any) => [row.key, { key: row.key, value: row.value ?? "" }])));
      }
    } catch {
      // lista vuota in caso di errore di rete
    } finally {
      setLoading(false);
    }
  }

  async function saveRow(previousKey: string) {
    setError(""); setNotice(""); setSaving(true);
    try {
      const res = await adminJson("/api/admin/settings", { method: "PUT", body: { previousKey, ...edits[previousKey] } });
      if (res.ok) { setNotice(`Impostazione «${edits[previousKey].key}» salvata.`); await loadSettings(); }
      else { const data = await res.json().catch(() => ({})); setError(data.error || "Salvataggio fallito."); }
    } catch { setError("Impossibile contattare il server. Riprova."); }
    setSaving(false);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const res = await adminJson("/api/admin/settings", {
        method: "POST",
        body: { key: form.key.trim(), value: form.value },
      });
      if (res.ok) {
        setNotice(`Impostazione «${form.key.trim()}» salvata.`);
        setForm({ key: "", value: "" });
        await loadSettings();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Salvataggio fallito.");
      }
    } catch {
      setError("Impossibile contattare il server. Riprova.");
    }
    setSaving(false);
  }

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Sistema"
        title="Impostazioni del sito"
        description="Coppie chiave/valore usate dal sito pubblico: contatti, social, link alla scuola e stato del Mercatino Libri Usati."
      ><Link href="/admin/settings/usage" className="btn btn-ghost">Dove vengono usate</Link></AdminPageHeader>

      <section className="panel p-6 sm:p-7">
        <p className="eyebrow">Aggiorna</p>
        <h2 className="mt-3 font-serif text-[1.85rem] leading-tight text-paper">
          Aggiungi o modifica un&apos;impostazione
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">
          Inserisci una chiave esistente per aggiornarne il valore, oppure una
          nuova chiave. Le modifiche sono pubblicate subito sul sito. Puoi usare <code className="font-mono text-paper">{"{chiave}"}</code> nei testi e titoli per inserire un valore.
        </p>

        {error && (
          <div className="mt-5">
            <ErrorBanner>{error}</ErrorBanner>
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-ok/25 bg-ok/10 px-4 py-3 text-sm text-ok"
          >
            {notice}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="mt-6 grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]"
        >
          <div>
            <label htmlFor="setting-key" className="field-label">
              Chiave
            </label>
            <input
              id="setting-key"
              list="cgv-setting-keys"
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value })}
              required
              placeholder="es. cgv_email"
              className="field font-mono text-xs"
            />
            <datalist id="cgv-setting-keys">
              {KNOWN_KEYS.map((item) => (
                <option key={item.key} value={item.key} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="setting-value" className="field-label">
              Valore
            </label>
            <input
              id="setting-value"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              required
              placeholder="Valore dell'impostazione"
              className="field"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-marker h-[42px] px-6"
          >
            {saving ? "Salvataggio…" : "Salva"}
          </button>
        </form>
      </section>

      {loading ? (
        <LoadingState label="Caricamento impostazioni…" />
      ) : settings.length === 0 ? (
        <EmptyState
          icon={<SettingsIcon className="h-5 w-5" />}
          title="Nessuna impostazione"
          description="Aggiungi la prima coppia chiave/valore per personalizzare il sito."
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <span className="font-mono text-[11px] font-medium leading-4 text-fog">
              {settings.length}{" "}
              {settings.length === 1 ? "impostazione" : "impostazioni"}
            </span>
            <span className="font-mono text-[11px] leading-4 text-fog">
              Ordinate per chiave
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table-cgv min-w-[640px]">
              <thead>
                <tr>
                  <th>Chiave</th>
                  <th>Valore</th>
                  <th>Aggiornato il</th>
                </tr>
              </thead>
              <tbody>
                {settings.map((setting) => (
                  <tr key={setting.key}>
                    <td><input aria-label={`Chiave ${setting.key}`} value={edits[setting.key]?.key ?? setting.key} onChange={(e) => setEdits({ ...edits, [setting.key]: { ...edits[setting.key], key: e.target.value } })} className="field min-w-40 font-mono text-xs" /></td>
                    <td><input aria-label={`Valore ${setting.key}`} value={edits[setting.key]?.value ?? ""} onChange={(e) => setEdits({ ...edits, [setting.key]: { ...edits[setting.key], value: e.target.value } })} className="field min-w-64" /></td>
                    <td className="whitespace-nowrap font-mono text-xs text-fog">
                      {setting.updated_at
                        ? new Date(setting.updated_at).toLocaleDateString(
                            "it-IT",
                          )
                        : "—"}
                      <button type="button" disabled={saving} onClick={() => saveRow(setting.key)} className="btn btn-ghost ml-3 px-3 py-1.5">Salva</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
