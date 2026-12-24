import Link from "next/link";
import { q } from "@/lib/db";
import { DeleteButton } from "@/components/admin/delete-button";
import {
  AdminPageHeader,
  EmptyState,
  StatusBadge,
} from "@/components/admin/ui";
import {
  ArrowUpRight,
  LayersIcon,
  PlusIcon,
} from "@/components/public/icons";

const TYPE_LABELS: Record<string, string> = {
  page: "Pagina",
  section: "Sezione",
  block: "Blocco",
};

export default async function ContentsList() {
  let contents: any[] = [];
  try {
    const rows = await q<any>(
      `SELECT * FROM contents ORDER BY updated_at DESC`,
    );
    contents = Array.isArray(rows) ? rows : [];
  } catch {
    contents = [];
  }

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Contenuti"
        title="Pagine e sezioni"
        description="Pagine, sezioni e blocchi pubblicabili sul sito. Solo i contenuti «Pubblicato» sono visibili online."
      >
        <Link href="/admin/contents/new" className="btn btn-marker">
          <PlusIcon className="h-4 w-4" />
          Nuovo contenuto
        </Link>
      </AdminPageHeader>

      {contents.length === 0 ? (
        <EmptyState
          icon={<LayersIcon className="h-5 w-5" />}
          title="Nessun contenuto"
          description="Crea la prima pagina o sezione del sito: potrai scriverne il testo e pubblicarla quando è pronta."
        >
          <Link href="/admin/contents/new" className="btn btn-marker">
            <PlusIcon className="h-4 w-4" />
            Nuovo contenuto
          </Link>
        </EmptyState>
      ) : (
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <span className="font-mono text-[11px] font-medium leading-4 text-fog">
              {contents.length}{" "}
              {contents.length === 1 ? "contenuto" : "contenuti"}
            </span>
            <span className="font-mono text-[11px] leading-4 text-fog">
              Ordinati per aggiornamento
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table-cgv min-w-[780px]">
              <thead>
                <tr>
                  <th>Titolo</th>
                  <th>Tipo</th>
                  <th>Slug</th>
                  <th>Stato</th>
                  <th className="text-right">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {contents.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link
                        href={`/admin/contents/${c.id}`}
                        className="font-medium text-paper transition-colors hover:text-paper"
                      >
                        {c.title}
                      </Link>
                    </td>
                    <td>
                      <span className="inline-flex rounded-md border border-line bg-night/50 px-2 py-0.5 font-mono text-[11px] font-medium leading-4 text-mist">
                        {TYPE_LABELS[c.type] ?? c.type}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-fog">{c.slug}</td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        {c.status === "published" && c.type !== "block" && (
                          <Link
                            href={`/page/${c.slug}`}
                            target="_blank"
                            title="Apri la pagina pubblica"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-fog transition-colors hover:bg-surface-2 hover:text-paper"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/contents/${c.id}`}
                          className="inline-flex items-center rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-mist transition-colors hover:border-line-strong hover:text-paper"
                        >
                          Modifica
                        </Link>
                        <DeleteButton url={`/api/admin/contents/${c.id}`} />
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
