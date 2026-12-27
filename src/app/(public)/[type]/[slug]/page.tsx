import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPublicSnapshot } from "@/lib/public-data";
import {
  formatDate,
  getAsideLinks,
  mercatinoState,
  PAGE_META,
  interpolateSettings,
  resolveContentBody,
  resolveLinks,
  displayName,
  isPlaceholderName,
  roleLabel,
  type AsideLink,
} from "@/lib/site-content";
import { isSafePhotoUrl } from "@/lib/input-validation";
import { RichContent } from "@/components/public/rich-content";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileTextIcon,
  HeartHandshakeIcon,
  MailIcon,
  UsersIcon,
} from "@/components/public/icons";
import type { Content, Person, PublicSnapshot } from "@/types";

export const dynamic = "force-dynamic";

const NEWS_MIGRATED_SLUGS = new Set([
  "libri-di-testo",
  "registro-elettronico",
  "rappresentante-di-classe",
]);

interface PageProps {
  params: Promise<{ type: string; slug: string }>;
}

function findContent(snapshot: PublicSnapshot | null, slug: string): Content | undefined {
  const contents = snapshot?.contents ?? [];
  return contents.find(
    (c) => c.slug === slug && c.status === "published",
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const snapshot = await getPublicSnapshot();
  const content = findContent(snapshot, slug);
  if (!content) return { title: "Pagina non trovata" };
  const meta = PAGE_META[slug];
  return {
    title: interpolateSettings(content.title, snapshot?.settings, false),
    description:
      meta?.lead ??
      `${interpolateSettings(content.title, snapshot?.settings, false)} — Comitato Genitori I.T.S. Francesco Viganò, Merate.`,
  };
}

function BackLink({ label = "Torna indietro" }: { label?: string }) {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-sm text-mist transition-colors duration-150 hover:text-paper"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}

function PeopleBlock({
  eyebrow,
  title,
  people,
  roles,
}: {
  eyebrow: string;
  title: string;
  people: Person[];
  roles: { role_key: string; label: string }[];
}) {
  if (people.length === 0) return null;
  return (
    <section className="mt-12">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 font-serif text-[2rem] leading-tight text-paper">
        {title}
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {people.map((person) => {
          const placeholder = isPlaceholderName(person.name);
          return (
            <li
              key={person.id}
              className="panel flex items-center gap-4 p-4 sm:p-5"
            >
              {isSafePhotoUrl(person.photo_url) && person.photo_url ? <img src={person.photo_url} alt="" className="h-14 w-14 shrink-0 border border-line object-cover" /> : <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center border border-line bg-night-2 text-fog"><UsersIcon className="h-5 w-5" /></span>}
              <span className="min-w-0">
                <span className="block font-mono text-[11px] leading-4 text-fog">
                  {roleLabel(person.role, roles)}
                </span>
                <span
                  className={`mt-1 block font-serif text-[1.35rem] leading-tight ${
                    placeholder ? "text-fog" : "text-paper"
                  }`}
                >
                  {displayName(person.name)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function AsideLinkRow({ item }: { item: AsideLink }) {
  const className =
    "group flex items-start justify-between gap-3 rounded-lg px-2.5 py-3 transition-colors duration-150 hover:bg-surface-2/60";
  const body = (
    <>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-paper">
          {item.label}
        </span>
        {item.note && (
          <span className="mt-0.5 block text-xs text-fog">{item.note}</span>
        )}
      </span>
      {item.external ? (
        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-fog" />
      ) : (
        <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-fog" />
      )}
    </>
  );

  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {body}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className}>
      {body}
    </Link>
  );
}

export default async function ContentPage({ params }: PageProps) {
  const { type, slug } = await params;
  const snapshot = await getPublicSnapshot();
  if (!snapshot) {
    redirect("/maintenance");
  }

  if (type === "section") redirect(`/page/${slug}`);
  if (NEWS_MIGRATED_SLUGS.has(slug)) redirect(`/news/${slug}`);

  const content = findContent(snapshot, slug);
  if (!content) {
    notFound();
  }

  const settings = snapshot.settings ?? [];
  const links = resolveLinks(settings);
  const people = (snapshot.people ?? []).filter(
    (p) =>
      p.is_active !== 0 &&
      p.is_active !== false &&
      p.role !== "rappresentante_cdi",
  );
  const peopleRoles = snapshot.people_roles ?? [];
  const media = (snapshot.media ?? []).filter(
    (item) => item.mime_type === "application/pdf" && (!item.kind || item.kind === "verbale"),
  );

  const meta = PAGE_META[slug];
  const body = interpolateSettings(resolveContentBody(slug, content.body, settings), settings);
  const title = interpolateSettings(content.title, settings, false);
  const asideLinks = getAsideLinks(slug, settings);
  const eyebrow = meta?.eyebrow ?? (type === "page" ? "Pagina" : "Sezione");
  const lead =
    meta?.lead ??
    "Informazioni e riferimenti utili a cura del Comitato Genitori dell'I.T.S. Viganò.";
  const updated = formatDate(content.updated_at);

  const mercatino =
    slug === "mercatino" ? mercatinoState(links.mercatinoStato) : null;
  const dsaPeople = people.filter((p) => p.role === "referente_dsa_bes");
  const mercatinoPeople = people.filter(
    (p) => p.role === "referente_mercatino",
  );

  return (
    <div>
      {/* Intestazione editoriale */}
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
            <span className="text-mist">{title}</span>
          </nav>

          <p className="eyebrow mt-8">{eyebrow}</p>
          <h1 className="mt-4 max-w-4xl font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1] tracking-[-0.02em] text-paper">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-mist">
            {lead}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] leading-4 text-fog">
            {updated && (
              <>
                <span aria-hidden="true">·</span>
                <span>Aggiornato il {updated}</span>
              </>
            )}
            {mercatino && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      mercatino.tone === "open"
                        ? "bg-ok"
                        : mercatino.tone === "closed"
                          ? "bg-err"
                          : "bg-fog"
                    }`}
                  />
                  Mercatino: {mercatino.label}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="shell grid items-start gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <article className="min-w-0">
          {mercatino && (
            <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-night-2 text-fog">
                <HeartHandshakeIcon className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="font-mono text-[11px] leading-4 text-fog">
                  Stato del Mercatino Libri Usati
                </p>
                <p className="mt-1 font-serif text-[1.5rem] leading-tight text-paper">
                  {mercatino.label}
                </p>
              </div>
              <p className="max-w-[230px] text-xs leading-relaxed text-mist">
                Lo stato viene aggiornato dal Comitato: prima di consegnare o
                ritirare, controlla anche le date del calendario.
              </p>
            </div>
          )}

          <RichContent html={body} className="max-w-[72ch]" />

          {slug === "verbali" && (
            <section className="mt-14">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Archivio documenti</p>
                  <h2 className="mt-3 font-serif text-[2.1rem] leading-tight text-paper">
                    Verbali delle assemblee
                  </h2>
                </div>
                {media.length > 0 && (
                  <span className="font-mono text-[11px] leading-4 text-fog">
                    {media.length} {media.length === 1 ? "file" : "file"}
                  </span>
                )}
              </div>

              {media.length > 0 ? (
                <ul className="mt-6 grid gap-3">
                  {media.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`/api/media/${item.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="panel panel-hover group flex items-center gap-4 p-4 sm:p-5"
                      >
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-night-2 text-fog">
                          <FileTextIcon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-paper">
                            {item.title || item.filename}
                          </span>
                          {item.description && <span className="mt-1 block text-sm leading-relaxed text-mist">{item.description}</span>}
                          <span className="mt-0.5 block font-mono text-[11px] leading-4 text-fog">
                            PDF · {item.filename} ·{" "}
                            {item.size >= 1024 * 1024
                              ? `${(item.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${Math.max(1, Math.round(item.size / 1024))} KB`}
                            {item.uploaded_at ? ` · ${formatDate(item.uploaded_at)}` : ""}
                          </span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-fog" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="panel mt-6 flex items-start gap-4 border-dashed p-6">
                  <FileTextIcon className="h-5 w-5 shrink-0 text-fog" />
                  <p className="text-sm leading-relaxed text-mist">
                    I verbali compariranno qui, pronti da consultare e scaricare.
                  </p>
                </div>
              )}
            </section>
          )}

          {slug === "cdi" && (
            <section className="mt-12 rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <p className="eyebrow">Documenti ufficiali</p>
              <h2 className="mt-4 font-serif text-[2rem] leading-tight text-paper">
                Consulta le delibere del Consiglio di Istituto
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist">
                Le delibere e gli atti ufficiali sono pubblicati sul sito
                dell&apos;Istituto.
              </p>
              <a
                href={links.cdiDelibere}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-marker mt-5"
              >
                Apri le delibere
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </section>
          )}

          {slug === "chi-siamo" && (
            <PeopleBlock
              eyebrow="Il gruppo di coordinamento"
              title="Referenti e collaboratori del CGV"
              people={people}
              roles={peopleRoles}
            />
          )}

          {slug === "mercatino" && (
            <PeopleBlock
              eyebrow="Il team"
              title="I referenti del Mercatino"
              people={mercatinoPeople}
              roles={peopleRoles}
            />
          )}

          {slug === "dsa-bes" && (
            <PeopleBlock
              eyebrow="Il referente"
              title="Il referente DSA e BES del CGV"
              people={dsaPeople}
              roles={peopleRoles}
            />
          )}
        </article>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="panel p-5 sm:p-6">
            <p className="eyebrow">Link utili</p>
            <ul className="-mx-2 mt-4 space-y-0.5">
              {asideLinks.map((item) => (
                <li key={item.href + item.label}>
                  <AsideLinkRow item={item} />
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-5 sm:p-6">
            <p className="eyebrow">Serve una mano?</p>
            <p className="mt-4 text-sm leading-relaxed text-mist">
              Siamo genitori come te. Scrivici per un dubbio, una proposta o per
              dare una mano al Comitato.
            </p>
            <a
              href={`mailto:${links.email}`}
              className="mt-4 flex items-center gap-2.5 rounded-lg border border-line bg-night/50 px-3.5 py-2.5 text-xs text-mist transition-colors duration-150 hover:border-line-strong hover:text-paper"
            >
              <MailIcon className="h-4 w-4 shrink-0 text-fog" />
              <span className="truncate">{links.email}</span>
            </a>
            <Link
              href="/page/contatti"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-paper"
            >
              Come partecipare
              <ArrowRight className="h-4 w-4 text-fog" />
            </Link>
          </div>

          <div className="px-1">
            <BackLink label="Torna alla home" />
          </div>
        </aside>
      </div>
    </div>
  );
}
