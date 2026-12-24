import Link from "next/link";
import { q } from "@/lib/db";
import { DeleteButton } from "@/components/admin/delete-button";
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from "@/components/admin/ui";
import { categoryLabel, formatDate } from "@/lib/site-content";
import {
  ArrowUpRight,
  NewspaperIcon,
  PlusIcon,
} from "@/components/public/icons";

export default async function NewsList() {
  let news: any[] = [];
  try {
    const rows = await q<any>(
      `SELECT * FROM news_articles ORDER BY is_pinned DESC, COALESCE(published_at, created_at) DESC`,
    );
    news = Array.isArray(rows) ? rows : [];
  } catch {
    news = [];
  }

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Bacheca"
        title="News e comunicazioni"
        description="Articoli, iniziative e avvisi pubblicati sul sito. Solo le notizie «Pubblicato» appaiono nella bacheca."
      >
        <Link href="/admin/news/new" className="btn btn-marker">
          <PlusIcon className="h-4 w-4" />
          Nuova notizia
        </Link>
      </AdminPageHeader>

      {news.length === 0 ? (
        <EmptyState
          icon={<NewspaperIcon className="h-5 w-5" />}
          title="Nessuna notizia"
          description="La bacheca è ancora vuota. Pubblica la prima comunicazione: iniziative del Comitato, informazioni dalla scuola o avvisi importanti."
        >
          <Link href="/admin/news/new" className="btn btn-marker">
            <PlusIcon className="h-4 w-4" />
            Nuova notizia
          </Link>
        </EmptyState>
      ) : (
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <span className="font-mono text-[11px] font-medium leading-4 text-fog">
              {news.length} {news.length === 1 ? "notizia" : "notizie"}
            </span>
            <span className="font-mono text-[11px] leading-4 text-fog">
              Più recenti in alto
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table-cgv min-w-[780px]">
              <thead>
                <tr>
                  <th>Titolo</th>
                  <th>Categoria</th>
                  <th>Slug</th>
                  <th>Stato</th>
                  <th className="text-right">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {news.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <Link
                        href={`/admin/news/${n.id}`}
                        className="font-medium text-paper transition-colors hover:text-paper"
                      >
                        {n.is_pinned ? <span className="mr-2 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[10px] text-accent">Fissata</span> : null}{n.title}
                      </Link>
                      <p className="mt-0.5 font-mono text-[11px] leading-4 text-fog">
                        {formatDate(n.published_at ?? n.created_at)}
                      </p>
                    </td>
                    <td>
                      <span className="inline-flex rounded-md border border-line bg-night/50 px-2 py-0.5 font-mono text-[11px] font-medium leading-4 text-mist">
                        {categoryLabel(n.category)}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-fog">{n.slug}</td>
                    <td>
                      <StatusBadge status={n.status} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        {n.status === "published" && (
                          <Link
                            href={`/news/${n.slug}`}
                            target="_blank"
                            title="Apri l'articolo pubblico"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-fog transition-colors hover:bg-surface-2 hover:text-paper"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/news/${n.id}`}
                          className="inline-flex items-center rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-mist transition-colors hover:border-line-strong hover:text-paper"
                        >
                          Modifica
                        </Link>
                        <DeleteButton url={`/api/admin/news/${n.id}`} />
                      </div>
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
