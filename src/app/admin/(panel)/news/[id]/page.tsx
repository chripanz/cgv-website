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
import type { NewsArticle } from "@/types";

const CATEGORY_HINTS: Record<string, string> = {
  iniziativa: "Eventi, progetti e attività del Comitato Genitori.",
  scuola: "Calendario, orario e comunicazioni dell'Istituto.",
  avviso: "Comunicazioni urgenti o importanti per le famiglie.",
};

export default function NewsEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = params.id === "new";

  const [article, setArticle] = useState<any>({
    title: "",
    slug: "",
    category: "iniziativa",
    content: "",
    status: "pending",
    is_pinned: false,
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    adminJson<NewsArticle>(`/api/admin/news/${params.id}`, { method: "GET" })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setArticle(data);
        } else {
          setError("Notizia non trovata.");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Errore nel caricamento della notizia.");
        setLoading(false);
      });
  }, [params.id, isNew]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!article.content?.trim()) {
      setError("Aggiungi almeno un blocco e inserisci il testo della notizia.");
      return;
    }
    setSaving(true);

    const method = isNew ? "POST" : "PUT";
    const url = isNew ? "/api/admin/news" : `/api/admin/news/${params.id}`;

    try {
      const res = await adminJson(url, { method, body: article });
      if (res.ok) {
        router.push("/admin/news");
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
    article.status === "published" && article.slug
      ? `/news/${article.slug}`
      : null;

  return (
    <div className="space-y-7">
      <div>
        <Link
          href="/admin/news"
          className="inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-paper"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna alle news
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="Bacheca"
        title={isNew ? "Nuova notizia" : "Modifica notizia"}
        description={
          isNew
            ? "Crea la notizia aggiungendo paragrafi, titoli ed elenchi. Potrai pubblicarla subito o salvarla come bozza."
            : "Aggiorna il contenuto usando i blocchi. Le notizie pubblicate aggiornano la bacheca del sito."
        }
      >
        <button type="button" onClick={() => setPreviewOpen(true)} className="btn btn-ghost">
          <EyeIcon className="h-4 w-4" />
          Anteprima
        </button>
        {publicHref && (
          <Link href={publicHref} target="_blank" className="btn btn-ghost">
            <ExternalLinkIcon className="h-4 w-4" />
            Apri articolo pubblico
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
          </Link>
        )}
      </AdminPageHeader>

      {error && <ErrorBanner>{error}</ErrorBanner>}

      {loading ? (
        <LoadingState label="Caricamento notizia…" />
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
                  value={article.title}
                  onChange={(e) =>
                    setArticle({ ...article, title: e.target.value })
                  }
                  required
                  placeholder="es. Aperte le iscrizioni al Mercatino"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="slug" className="field-label">
                  Slug
                </label>
                <input
                  id="slug"
                  value={article.slug}
                  onChange={(e) =>
                    setArticle({ ...article, slug: e.target.value })
                  }
                  required
                  placeholder="es. apertura-mercatino"
                  className="field font-mono text-xs"
                />
              </div>
            </div>

            <NewsBlockEditor
              key={article.id ? `loaded-${article.id}` : `initial-${params.id}`}
              initialValue={article.content ?? ""}
              onChange={(content) => setArticle((current: any) => ({ ...current, content }))}
            />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="panel space-y-5 p-5 sm:p-6">
              <p className="eyebrow">Impostazioni</p>

              <div>
                <label htmlFor="category" className="field-label">
                  Categoria
                </label>
                <select
                  id="category"
                  value={article.category}
                  onChange={(e) =>
                    setArticle({ ...article, category: e.target.value })
                  }
                  className="field"
                >
                  <option value="iniziativa">Iniziativa</option>
                  <option value="scuola">Scuola</option>
                  <option value="avviso">Avviso</option>
                </select>
                <p className="mt-2 text-xs leading-relaxed text-fog">
                  {CATEGORY_HINTS[article.category] ?? ""}
                </p>
              </div>

              <div>
                <label htmlFor="status" className="field-label">
                  Stato
                </label>
                <select
                  id="status"
                  value={article.status}
                  onChange={(e) =>
                    setArticle({ ...article, status: e.target.value })
                  }
                  className="field"
                >
                  <option value="draft">Bozza</option>
                  <option value="pending">Da pubblicare</option>
                  <option value="published">Pubblicato</option>
                </select>
                <p className="mt-2 text-xs leading-relaxed text-fog">
                  Solo le notizie «Pubblicato» compaiono nella bacheca del sito.
                </p>
              </div>

              <div className="space-y-2.5 border-t border-line pt-5">
                <label className="flex items-center gap-2 text-sm text-mist">
                  <input type="checkbox" checked={Boolean(article.is_pinned)} onChange={(e) => setArticle({ ...article, is_pinned: e.target.checked })} />
                  Fissa in alto nella bacheca
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-marker w-full py-2.5"
                >
                  {saving ? "Salvataggio…" : "Salva notizia"}
                </button>
                {!isNew && (
                  <div className="flex justify-center pt-1">
                    <DeleteButton
                      url={`/api/admin/news/${params.id}`}
                      onDeleted={() => router.push("/admin/news")}
                    />
                  </div>
                )}
              </div>
            </div>

            {!isNew && (
              <p className="px-2 font-mono text-[11px] leading-4 text-fog">
                ID {String(params.id).slice(0, 8)}
                {article.published_at
                  ? ` · ${new Date(article.published_at).toLocaleDateString("it-IT")}`
                  : ""}
              </p>
            )}
          </aside>
        </form>
      )}
      <NewsArticlePreview article={article} open={previewOpen} onClose={() => setPreviewOpen(false)} />
    </div>
  );
}
