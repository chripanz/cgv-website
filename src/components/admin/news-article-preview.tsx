"use client";

import { useEffect, useRef } from "react";
import { RichContent } from "@/components/public/rich-content";
import { categoryLabel, formatDate, plainTextContent, readingMinutes } from "@/lib/site-content";
import { CloseIcon, ClockIcon } from "@/components/public/icons";

type PreviewArticle = {
  title?: string;
  category?: string;
  content?: string;
  published_at?: string | null;
  created_at?: string | null;
};

export function NewsArticlePreview({
  article,
  open,
  onClose,
  kind = "notizia",
}: {
  article: PreviewArticle;
  open: boolean;
  onClose: () => void;
  kind?: "notizia" | "pagina";
}) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  const content = plainTextContent(article.content);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-paper/70 p-2 backdrop-blur-sm sm:p-5"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-preview-title"
        className="flex h-[min(94vh,960px)] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-line bg-night shadow-2xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3 sm:px-6">
          <div>
            <p className="text-sm font-semibold text-paper">Anteprima {kind}</p>
            <p className="mt-0.5 text-xs text-mist">Così apparirà sul sito pubblico</p>
          </div>
          <button ref={closeButton} type="button" onClick={onClose} className="btn btn-ghost rounded-lg px-3 py-2" aria-label="Chiudi anteprima">
            <CloseIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Torna alla modifica</span>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="border-b border-line bg-surface">
            <div className="shell py-10 sm:py-14">
              <p className="eyebrow">{kind === "pagina" ? "Pagina pubblica" : `Bacheca · ${categoryLabel(article.category || "iniziativa")}`}</p>
              <h2 id="news-preview-title" className="mt-5 max-w-4xl text-[clamp(2rem,5vw,3.8rem)] font-semibold leading-[1.04] tracking-[-0.05em] text-paper">
                {article.title?.trim() || "Titolo della notizia"}
              </h2>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-fog">
                <span>{formatDate(article.published_at ?? article.created_at) || "Data di pubblicazione"}</span>
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {readingMinutes(content)} min di lettura
                </span>
              </div>
            </div>
          </div>

          <div className="shell grid items-start gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-12">
            <article className="rich-content min-w-0 max-w-[72ch]">
              {content ? (
                <RichContent html={article.content ?? ""} />
              ) : (
                <p className="text-mist">Il testo della notizia apparirà qui.</p>
              )}
            </article>
            <aside className="hidden space-y-4 lg:block">
              <div className="panel rounded-lg p-5">
                <p className="eyebrow">Dalla bacheca</p>
                <p className="mt-3 text-sm leading-relaxed text-mist">Le famiglie potranno consultare la notizia insieme alle altre comunicazioni del Comitato.</p>
              </div>
            </aside>
          </div>
          <div className="border-t border-line bg-surface px-5 py-5 text-center text-xs text-fog">
            Fine del contenuto · Comitato Genitori I.T.S. Viganò
          </div>
        </div>
      </section>
    </div>
  );
}
