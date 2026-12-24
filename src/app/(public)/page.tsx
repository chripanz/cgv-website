import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "@/components/public/icons";
import { getPublicSnapshot } from "@/lib/public-data";
import {
  categoryLabel,
  excerpt,
  formatDate,
  getSetting,
  interpolateSettings,
  mercatinoState,
  resolveLinks,
} from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const snapshot = await getPublicSnapshot();
  if (!snapshot) redirect("/maintenance");

  const news = snapshot.news ?? [];
  const settings = snapshot.settings ?? [];
  const links = resolveLinks(settings);
  const copy = (key: string, fallback: string) =>
    interpolateSettings(getSetting(settings, key, fallback), settings, false);
  const featuredNews = news
    .filter((item) => item.status === "published")
    .sort(
      (a, b) =>
        Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned)) ||
        new Date(b.published_at ?? b.created_at).getTime() -
          new Date(a.published_at ?? a.created_at).getTime(),
    )
    .slice(0, 3);
  const mercatino = mercatinoState(links.mercatinoStato);
  const resources = [
    {
      title: "Libri di testo",
      description: "Elenchi ufficiali e indicazioni per verificare gli ISBN.",
      href: "/news/libri-di-testo",
    },
    {
      title: "Mercatino libri usati",
      description: "Regole, consegne e aggiornamenti sull’iniziativa.",
      href: "/page/mercatino",
    },
    {
      title: "Registro elettronico",
      description: "Come accedere allo strumento ufficiale della scuola.",
      href: "/news/registro-elettronico",
    },
    {
      title: "Rappresentanti di classe",
      description: "Un riferimento pratico per partecipare con consapevolezza.",
      href: "/news/rappresentante-di-classe",
    },
  ];

  return (
    <div>
      <section className="home-hero shell py-16 text-center sm:py-20 lg:py-24 bg-[url('/scuola.png')]">
        <div className="site-enter mx-auto flex max-w-[900px] flex-col items-center">
          <h1 className="max-w-[840px] text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[1.01] tracking-[-0.065em] text-paper">
            {copy("home_hero_title", "La scuola cresce quando le famiglie ci sono.")}
          </h1>
          <p className="mt-6 max-w-[620px] text-[16px] leading-7 text-paper sm:text-[17px]">
            {copy("home_hero_text", "Siamo il Comitato Genitori dell’Istituto Tecnico Statale Francesco Viganò. Mettiamo in relazione famiglie e scuola, con idee concrete e partecipazione.")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/page/chi-siamo" className="site-link-arrow inline-flex items-center gap-2 border border-accent bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover">
              {copy("home_hero_primary_label", "Conosci il Comitato")} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/page/contatti" className="site-link-arrow inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-paper underline decoration-accent decoration-1 underline-offset-4 transition-colors hover:text-accent">
              {copy("home_hero_secondary_label", "Partecipa anche tu")}
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface-2 py-8 sm:py-10" aria-label="Accessi rapidi">
        <div className="shell grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {resources.map((item) => (
            <Link key={item.href} href={item.href} className="group flex min-h-[142px] flex-col justify-between border border-line bg-surface px-5 py-5 shadow-[0_1px_2px_rgba(32,43,39,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm sm:px-5 lg:px-5 lg:py-6">
              <span className="flex items-center justify-between gap-3 text-[15px] font-semibold tracking-[-0.02em] text-paper">
                {item.title}<ArrowUpRight className="h-4 w-4 shrink-0 text-fog transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </span>
              <span className="mt-1 text-[12px] leading-5 text-mist">{item.description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface py-16 sm:py-20 lg:py-24">
        <div className="shell grid gap-8 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">
          <div>
            <p className="eyebrow">Bacheca CGV</p>
            <h2 className="mt-4 max-w-md text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.055em]">
              {copy("home_news_title", "Le notizie, senza perderti nulla.")}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-mist">
              {copy("home_news_text", "Comunicazioni, iniziative e avvisi per le famiglie dell’Istituto.")}
            </p>
            <Link href="/news" className="site-link-arrow mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent">
              Vai alla bacheca <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="border-t border-line">
            {featuredNews.length > 0 ? (
              featuredNews.map((article) => (
                <Link key={article.id} href={`/news/${article.slug}`} className="group grid gap-2 border-b border-line py-5 sm:grid-cols-[130px_1fr] sm:gap-6 sm:py-6">
                  <div className="flex gap-2 text-xs text-fog sm:block">
                    <span className="font-semibold text-accent">{categoryLabel(article.category)}</span>
                    {article.is_pinned ? <span className="font-semibold text-paper">· Fissata</span> : null}
                    <span className="hidden sm:block sm:pt-1">{formatDate(article.published_at ?? article.created_at)}</span>
                    <span className="sm:hidden">· {formatDate(article.published_at ?? article.created_at)}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-[-0.035em] transition-colors group-hover:text-accent sm:text-xl">{interpolateSettings(article.title, settings, false)}</h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-6 text-mist">{excerpt(interpolateSettings(article.content, settings), 170)}</p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="border-b border-line py-6">
                <p className="text-xs font-semibold text-accent">BACHECA IN PREPARAZIONE</p>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.03em]">Le comunicazioni del Comitato appariranno qui.</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-mist">La bacheca raccoglierà convocazioni, iniziative e aggiornamenti utili alle famiglie.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-surface-2 py-16 sm:py-20 lg:py-24">
        <div className="shell grid gap-9 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="eyebrow">Chi siamo</p>
            <h2 className="mt-4 max-w-md text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.055em]">
              {copy("home_about_title", "Famiglie presenti. Scuola più forte.")}
            </h2>
          </div>
          <div className="max-w-2xl">
            <p className="text-[16px] leading-7 text-mist">
              {copy("home_about_text", "Il CGV è un organismo autonomo e indipendente, formato dai rappresentanti di classe e dai genitori che desiderano partecipare. Lavoriamo al fianco degli organi scolastici: non ci sostituiamo a loro, ma portiamo proposte e collaborazione.")}
            </p>
            <div className="mt-7 grid gap-5 border-t border-line-strong pt-5 sm:grid-cols-3 sm:gap-6">
              <div><h3 className="text-sm font-semibold">Rappresentare</h3><p className="mt-1.5 text-sm leading-5 text-mist">Esigenze e idee delle famiglie, con spirito costruttivo.</p></div>
              <div><h3 className="text-sm font-semibold">Sostenere</h3><p className="mt-1.5 text-sm leading-5 text-mist">Progetti didattici, competenze e dotazioni per gli studenti.</p></div>
              <div><h3 className="text-sm font-semibold">Connettere</h3><p className="mt-1.5 text-sm leading-5 text-mist">Persone e occasioni di confronto nella comunità scolastica.</p></div>
            </div>
            <Link href="/page/chi-siamo" className="site-link-arrow mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent">
              Il Comitato e i suoi referenti <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell grid gap-4 py-16 sm:py-20 lg:grid-cols-[1fr_1fr] lg:gap-5 lg:py-24">
        <div className="border border-line bg-surface p-6 sm:p-8">
          <p className="eyebrow">Mercatino libri usati</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <h2 className="text-[clamp(1.8rem,3vw,2.4rem)] font-semibold tracking-[-0.05em]">Un aiuto concreto alle famiglie.</h2>
            <span className={`inline-flex items-center gap-2 text-xs font-semibold ${mercatino.tone === "open" ? "text-accent" : "text-mist"}`}>
              <span className={`h-2 w-2 rounded-full ${mercatino.tone === "open" ? "bg-accent" : "bg-fog"}`} />{mercatino.label}
            </span>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-6 text-mist">
            Libri usati e camici di laboratorio: l’iniziativa aiuta a contenere
            le spese e contribuisce ai progetti della scuola.
          </p>
          <Link href="/page/mercatino" className="site-link-arrow mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">
            Regole e informazioni <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="border border-line bg-surface-2 p-6 sm:p-8">
          <p className="eyebrow">Trasparenza</p>
          <h2 className="mt-5 text-[clamp(1.8rem,3vw,2.4rem)] font-semibold tracking-[-0.05em]">Le decisioni e i documenti del Comitato.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-mist">
            I verbali delle assemblee sono a disposizione delle famiglie. Per
            consultare lo Statuto e le delibere del Consiglio di Istituto trovi
            i riferimenti nelle pagine dedicate.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-accent">
            <Link href="/page/verbali" className="site-link-arrow inline-flex items-center gap-2">Verbali <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/page/cdi" className="site-link-arrow inline-flex items-center gap-2">Consiglio di Istituto <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="bg-brand-deep py-14 text-brand-on-dark sm:py-16 lg:py-20">
        <div className="shell flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
          <div>
            <p className="eyebrow text-brand-soft">Partecipa</p>
            <h2 className="mt-3 max-w-2xl text-[clamp(1.8rem,3.8vw,2.8rem)] font-semibold leading-tight tracking-[-0.05em] text-brand-on-dark">{copy("home_participate_title", "Anche una mano ogni tanto può fare la differenza.")}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-brand-soft">{copy("home_participate_text", "Assemblee, mercatino o una competenza da condividere: c’è spazio per il contributo di ogni famiglia.")}</p>
          </div>
          <Link href="/page/contatti" className="site-link-arrow inline-flex shrink-0 items-center gap-2 self-start border border-brand-on-dark bg-brand-on-dark px-5 py-3 text-sm font-semibold text-brand-deep transition-colors hover:bg-white sm:self-center">
            {copy("home_participate_button", "Scrivi al CGV")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
