import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPublicSnapshot } from "@/lib/public-data";
import {
  categoryLabel,
  excerpt,
  formatDate,
  interpolateSettings,
  readingMinutes,
  resolveLinks,
} from "@/lib/site-content";
import type { PublicSnapshot, NewsArticle } from "@/types";
import {
  ArrowLeft,
  ArrowRight,
  ClockIcon,
  MailIcon,
} from "@/components/public/icons";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function findArticle(snapshot: PublicSnapshot | null, slug: string): NewsArticle | undefined {
  const news = snapshot?.news ?? [];
  return news.find((n) => n.slug === slug && n.status === "published");
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const snapshot = await getPublicSnapshot();
  const article = findArticle(snapshot, slug);
  if (!article) return { title: "Notizia non trovata" };
  return {
    title: interpolateSettings(article.title, snapshot?.settings, false),
    description: excerpt(interpolateSettings(article.content, snapshot?.settings), 160),
  };
}

export default async function NewsDetail({ params }: PageProps) {
  const { slug } = await params;
  const snapshot = await getPublicSnapshot();
  if (!snapshot) {
    redirect("/maintenance");
  }

  const article = findArticle(snapshot, slug);
  if (!article) {
    notFound();
  }

  const links = resolveLinks(snapshot.settings ?? []);
  const settings = snapshot.settings ?? [];
  const title = interpolateSettings(article.title, settings, false);
  const content = interpolateSettings(article.content, settings);
  const news = snapshot.news ?? [];
  const related = news
    .filter((n) => n.status === "published" && n.id !== article.id)
    .sort(
      (a, b) =>
        new Date(b.published_at ?? b.created_at).getTime() -
        new Date(a.published_at ?? a.created_at).getTime(),
    )
    .slice(0, 3);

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
            <Link
              href="/news"
              className="transition-colors duration-150 hover:text-paper"
            >
              News
            </Link>
            <span aria-hidden="true">/</span>
            <span className="line-clamp-1 text-mist">{title}</span>
          </nav>

          <p className="mt-8 font-mono text-[11px] leading-4 text-mist">
            {categoryLabel(article.category)}
          </p>
          <h1 className="mt-4 max-w-4xl font-serif text-[clamp(2.2rem,5.2vw,4rem)] leading-[1.02] tracking-[-0.02em] text-paper">
            {title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] leading-4 text-fog">
            <time dateTime={article.published_at ?? article.created_at}>
              {formatDate(article.published_at ?? article.created_at)}
            </time>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-3.5 w-3.5" />
              {readingMinutes(content)} min di lettura
            </span>
          </div>
        </div>
      </header>

      <div className="shell grid items-start gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <article className="min-w-0">
          <div
            className="rich-content max-w-[72ch]"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-line pt-8">
            <Link href="/news" className="btn btn-ghost">
              <ArrowLeft className="h-4 w-4" />
              Torna alla bacheca
            </Link>
            <a href={`mailto:${links.email}`} className="btn btn-ghost">
              <MailIcon className="h-4 w-4" />
              Scrivi al Comitato
            </a>
          </div>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-24">
          {related.length > 0 && (
            <div className="panel p-5 sm:p-6">
              <p className="eyebrow">Dalla bacheca</p>
              <ul className="-mx-2 mt-4 space-y-0.5">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/news/${item.slug}`}
                      className="group block rounded-lg px-2.5 py-3 transition-colors duration-150 hover:bg-surface-2/60"
                    >
                      <span className="block font-mono text-[11px] leading-4 text-fog">
                        {categoryLabel(item.category)}
                      </span>
                      <span className="mt-1 block font-serif text-[1.3rem] leading-snug text-paper">
                        {interpolateSettings(item.title, settings, false)}
                      </span>
                      <span className="mt-1 block font-mono text-[11px] leading-4 text-fog">
                        {formatDate(item.published_at ?? item.created_at)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/news"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-paper"
              >
                Tutte le news
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <div className="panel p-5 sm:p-6">
            <p className="eyebrow">Segnalazioni</p>
            <p className="mt-4 text-sm leading-relaxed text-mist">
              Hai un&apos;informazione da condividere con le famiglie o vuoi
              proporre un&apos;iniziativa? Scrivici.
            </p>
            <Link href="/page/contatti" className="btn btn-ghost mt-4 w-full">
              Contatta il CGV
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
