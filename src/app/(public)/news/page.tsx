import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPublicSnapshot } from "@/lib/public-data";
import {
  categoryLabel,
  excerpt,
  formatDate,
  interpolateSettings,
  readingMinutes,
} from "@/lib/site-content";
import {
  ArrowRight,
  ClockIcon,
  PinIcon,
} from "@/components/public/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News e comunicazioni",
  description:
    "Iniziative, comunicazioni della scuola e avvisi del Comitato Genitori I.T.S. Francesco Viganò di Merate.",
};

const CATEGORIES = ["iniziativa", "scuola", "avviso"] as const;

interface PageProps {
  searchParams: Promise<{ categoria?: string | string[]; pagina?: string | string[] }>;
}

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function NewsList({ searchParams }: PageProps) {
  const snapshot = await getPublicSnapshot();
  if (!snapshot) {
    redirect("/maintenance");
  }

  const sp = await searchParams;
  const requested = first(sp.categoria);
  const requestedPage = Number.parseInt(first(sp.pagina), 10);
  const currentPage = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const active = (CATEGORIES as readonly string[]).includes(requested)
    ? requested
    : "";

  const news = snapshot.news ?? [];
  const settings = snapshot.settings ?? [];
  const all = news
    .filter((n) => n.status === "published")
    .sort(
      (a, b) =>
        Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned)) ||
        new Date(b.published_at ?? b.created_at).getTime() -
        new Date(a.published_at ?? a.created_at).getTime(),
    );

  const counts: Record<string, number> = { all: all.length };
  for (const category of CATEGORIES) {
    counts[category] = all.filter((n) => n.category === category).length;
  }

  const chronological = (active ? all.filter((n) => n.category === active) : all)
    .sort((a, b) => new Date(b.published_at ?? b.created_at).getTime() - new Date(a.published_at ?? a.created_at).getTime());
  const pinned = chronological.filter((article) => Boolean(article.is_pinned));
  const unpinned = chronological.filter((article) => !article.is_pinned);
  const pinnedOnFirstPage = pinned.slice(0, 8);
  const firstPageArticles = [...pinnedOnFirstPage, ...unpinned.slice(0, 8 - pinnedOnFirstPage.length)];
  const laterArticles = chronological.filter((article) => !firstPageArticles.some((firstPageArticle) => firstPageArticle.id === article.id));
  const pageCount = Math.max(1, 1 + Math.ceil(laterArticles.length / 8));
  const safePage = Math.min(currentPage, pageCount);
  const articles = safePage === 1 ? firstPageArticles : laterArticles.slice((safePage - 2) * 8, (safePage - 1) * 8);

  const tabs = [
    { key: "", label: "Tutte", count: counts.all },
    ...CATEGORIES.map((category) => ({
      key: category,
      label: categoryLabel(category),
      count: counts[category],
    })),
  ];

  return (
    <div>
      <header className="border-b border-line">
        <div className="shell site-enter py-12 sm:py-16 lg:py-20">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] leading-4 text-fog"
          >
            <Link
              href="/"
              className="transition-colors duration-150 hover:text-paper"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-mist">News</span>
          </nav>

          <p className="eyebrow mt-8">Bacheca</p>
          <h1 className="mt-4 max-w-4xl font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1] tracking-[-0.02em] text-paper">
            Notizie e comunicazioni
          </h1>
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-mist">
            Iniziative del Comitato, comunicazioni della scuola e avvisi
            importanti: tutto quello che serve sapere, raccontato con parole
            chiare.
          </p>

          <p className="mt-8 font-mono text-[11px] leading-4 text-fog">
            {all.length}{" "}
            {all.length === 1 ? "articolo pubblicato" : "articoli pubblicati"} ·
            Iniziative · Scuola · Avvisi
          </p>
        </div>
      </header>

      <div className="shell py-12 sm:py-16">
        {all.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-1 border-b border-line"
            role="navigation"
            aria-label="Filtra per categoria"
          >
            {tabs.map((tab) => {
              const isActive = active === tab.key;
              const href = tab.key ? `/news?categoria=${tab.key}` : "/news";
              return (
                <Link
                  key={tab.key || "all"}
                  href={href}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors duration-150 ${
                    isActive
                      ? "border-accent text-paper"
                      : "border-transparent text-mist hover:text-paper"
                  }`}
                >
                  {tab.label}
                  <span className="font-mono text-[11px] leading-4 tabular-nums text-fog">
                    {tab.count}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {articles.length === 0 ? (
          <div className="mt-8 border-y border-line py-8 sm:py-12">
            <div className="max-w-2xl">
              <p className="eyebrow">
                {all.length === 0 ? "Bacheca in preparazione" : "Nessun risultato"}
              </p>
              <h2 className="mt-5 font-serif text-[clamp(1.8rem,3.2vw,2.4rem)] leading-[1.05] text-paper">
                {all.length === 0
                  ? "La bacheca è ancora vuota"
                  : `Nessuna notizia in «${categoryLabel(active)}»`}
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-mist">
                {all.length === 0
                  ? "Qui pubblicheremo le iniziative del Comitato, le comunicazioni della scuola e gli avvisi importanti. Torna a trovarci presto."
                  : "Prova a consultare tutte le categorie: potrebbero esserci aggiornamenti in altre sezioni della bacheca."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {all.length > 0 ? (
                  <Link href="/news" className="btn btn-marker">
                    Vedi tutte le news
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link href="/page/contatti" className="btn btn-marker">
                    Proponi un&apos;iniziativa
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t border-line">
            {articles.map((article) => (
              <article key={article.id} className="border-b border-line">
                <Link
                  href={`/news/${article.slug}`}
                  className="grid gap-4 py-8 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[180px_minmax(0,1fr)_auto]"
                >
                  <div>
                    <p className="font-mono text-[11px] leading-4 text-mist">
                      {categoryLabel(article.category)}
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] leading-4 text-fog">
                      {formatDate(article.published_at ?? article.created_at)}
                    </p>
                  </div>
                  <div>
                    <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[1.08] text-paper">
                      {interpolateSettings(article.title, settings)}
                    </h2>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-mist">
                      {excerpt(interpolateSettings(article.content, settings), 200)}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-paper">
                      Leggi l&apos;articolo
                      <ArrowRight className="h-4 w-4 text-fog" />
                    </span>
                  </div>
                  <div className="col-start-auto flex items-center gap-3 sm:col-start-2 lg:col-start-auto lg:flex-col lg:items-end lg:gap-2">
                    {article.is_pinned ? <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent"><PinIcon className="h-3.5 w-3.5" />Fissata</span> : null}
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] leading-4 text-fog">
                      <ClockIcon className="h-3.5 w-3.5" />
                      {readingMinutes(article.content)} min
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
        {articles.length > 0 && pageCount > 1 && (
          <nav aria-label="Pagine delle notizie" className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <span className="text-xs text-fog">Pagina {safePage} di {pageCount}</span>
            <div className="flex items-center gap-2">
              {safePage > 1 && <Link href={`${active ? `/news?categoria=${active}&` : "/news?"}pagina=${safePage - 1}`} className="btn btn-ghost px-3 py-2">← Indietro</Link>}
              {safePage < pageCount && <Link href={`${active ? `/news?categoria=${active}&` : "/news?"}pagina=${safePage + 1}`} className="btn btn-ghost px-3 py-2">Avanti →</Link>}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
