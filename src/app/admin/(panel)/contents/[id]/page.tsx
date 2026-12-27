"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { adminErrorMessage, adminJson } from "@/components/admin/admin-fetch";
import { DeleteButton } from "@/components/admin/delete-button";
import { NewsBlockEditor } from "@/components/admin/news-block-editor";
import { NewsArticlePreview } from "@/components/admin/news-article-preview";
import {
  AdminPageHeader,
  ErrorBanner,
  LoadingState,
} from "@/components/admin/ui";
import {
  ArrowLeft,
  ArrowUpRight,
  EyeIcon,
  ExternalLinkIcon,
} from "@/components/public/icons";
import type { Content } from "@/types";

export default function ContentEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = params.id === "new";

  const [content, setContent] = useState<any>({
    type: "page",
    slug: "",
    title: "",
    body: "",
    status: "pending",
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    adminJson<Content>(`/api/admin/contents/${params.id}`, { method: "GET" })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setContent(data);
        } else {
          setError("Contenuto non trovato.");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Errore nel caricamento del contenuto.");
        setLoading(false);
      });
  }, [params.id, isNew]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const method = isNew ? "POST" : "PUT";
    const url = isNew ? "/api/admin/contents" : `/api/admin/contents/${params.id}`;

    try {
      const res = await adminJson(url, { method, body: content });
      if (res.ok) {
        router.push("/admin/contents");
        router.refresh();
        return;
      }
      setError(await adminErrorMessage(res, "Salvataggio fallito."));
    } catch {
      setError("Impossibile contattare il server. Riprova.");
    }
    setSaving(false);
  }

  const publicHref =
    content.status === "published" && content.slug && content.type !== "block"
      ? `/page/${content.slug}`
      : null;

  return (
    <div className="space-y-7">
      <div>
        <Link
          href="/admin/contents"
          className="inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-paper"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna ai contenuti
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="Contenuti"
        title={isNew ? "Nuovo contenuto" : "Modifica contenuto"}
        description={
          isNew
            ? "Crea una pagina o una sezione. Potrai pubblicarla subito o lasciarla come bozza."
            : "Aggiorna i testi e le impostazioni della pagina. Le modifiche pubblicate aggiornano la cache del sito."
        }
      >
        <button type="button" onClick={() => setPreviewOpen(true)} className="btn btn-ghost"><EyeIcon className="h-4 w-4" />Anteprima</button>
        {publicHref && (
          <Link
            href={publicHref}
            target="_blank"
            className="btn btn-ghost"
          >
            <ExternalLinkIcon className="h-4 w-4" />
            Apri pagina pubblica
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
          </Link>
        )}
      </AdminPageHeader>

      {error && <ErrorBanner>{error}</ErrorBanner>}

      {loading ? (
        <LoadingState label="Caricamento contenuto…" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]"
        >
          <div className="panel space-y-6 p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_220px]">
              <div>
                <label htmlFor="title" className="field-label">
                  Titolo
                </label>
                <input
                  id="title"
                  value={content.title}
                  onChange={(e) =>
                    setContent({ ...content, title: e.target.value })
                  }
                  required
                  placeholder="es. Chi Siamo"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="slug" className="field-label">
                  Slug
                </label>
                <input
                  id="slug"
                  value={content.slug}
                  onChange={(e) =>
                    setContent({ ...content, slug: e.target.value })
                  }
                  required
                  placeholder="es. chi-siamo"
                  className="field font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="body" className="field-label">
                Corpo della pagina
              </label>
              <NewsBlockEditor key={content.id ? `loaded-${content.id}` : `initial-${params.id}`} label="Contenuto della pagina" initialValue={content.body ?? ""} onChange={(body) => setContent((current: any) => ({ ...current, body }))} />
              <p className="mt-2.5 text-xs leading-relaxed text-fog">
                Componi la pagina con blocchi. Puoi usare anche segnaposto come <code className="font-mono text-mist">{"{cgv_email}"}</code> per inserire i valori del pannello. Se lasci vuoto il corpo, la pagina mostra il testo redazionale predefinito.
              </p>
            </div>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="panel space-y-5 p-5 sm:p-6">
              <p className="eyebrow">Impostazioni</p>

              <div>
                <label htmlFor="type" className="field-label">
                  Tipo di contenuto
                </label>
                <select
                  id="type"
                  value={content.type}
                  onChange={(e) =>
                    setContent({ ...content, type: e.target.value })
                  }
                  className="field"
                >
                  <option value="page">Pagina</option>
                  <option value="section">Sezione</option>
                  <option value="block">Blocco</option>
                </select>
                <p className="mt-2 text-xs leading-relaxed text-fog">
                  URL pubblico: <code className="font-mono">/page/slug</code>
                </p>
              </div>

              <div>
                <label htmlFor="status" className="field-label">
                  Stato
                </label>
                <select
                  id="status"
                  value={content.status}
                  onChange={(e) =>
                    setContent({ ...content, status: e.target.value })
                  }
                  className="field"
                >
                  <option value="draft">Bozza</option>
                  <option value="pending">Da pubblicare</option>
                  <option value="published">Pubblicato</option>
                </select>
                <p className="mt-2 text-xs leading-relaxed text-fog">
                  Solo i contenuti «Pubblicato» compaiono sul sito pubblico.
                </p>
              </div>

              <div className="space-y-2.5 border-t border-line pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-marker w-full py-2.5"
                >
                  {saving ? "Salvataggio…" : "Salva contenuto"}
                </button>
                {!isNew && (
                  <div className="flex justify-center pt-1">
                    <DeleteButton
                      url={`/api/admin/contents/${params.id}`}
                      onDeleted={() => router.push("/admin/contents")}
                    />
                  </div>
                )}
              </div>
            </div>

            {!isNew && (
              <p className="px-2 font-mono text-[11px] leading-4 text-fog">
                ID {String(params.id).slice(0, 8)} · versione{" "}
                {content.version ?? 1}
              </p>
            )}
          </aside>
        </form>
      )}
      <NewsArticlePreview kind="pagina" article={{ title: content.title, content: content.body }} open={previewOpen} onClose={() => setPreviewOpen(false)} />
    </div>
  );
}
