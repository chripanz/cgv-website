import Link from "next/link";
import { getPublicSnapshot } from "@/lib/public-data";
import { getSchoolLinks, resolveLinks } from "@/lib/site-content";
import { BrandLockup } from "./brand";
import { ArrowUpRight, FacebookIcon, InstagramIcon, MailIcon } from "./icons";

const pages = [
  { href: "/page/chi-siamo", label: "Chi siamo" },
  { href: "/news", label: "Notizie" },
  { href: "/page/verbali", label: "Verbali" },
  { href: "/page/cdi", label: "Consiglio di Istituto" },
  { href: "/page/contatti", label: "Contatti" },
];

export async function Footer() {
  const snapshot = await getPublicSnapshot();
  const settings = snapshot?.settings ?? [];
  const links = resolveLinks(settings);
  const schoolLinks = getSchoolLinks(settings);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_0.9fr_1fr] lg:gap-12 lg:py-14">
        <div>
          <BrandLockup />
          <p className="mt-5 max-w-xs text-sm leading-6 text-mist">
            Un punto d’incontro tra le famiglie e {links.address}.
          </p>
          <p className="mt-4 text-xs text-fog">Organismo autonomo e indipendente</p>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.08em] text-fog">IL COMITATO</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {pages.map((item) => <li key={item.href}><Link className="text-mist transition-colors hover:text-accent" href={item.href}>{item.label}</Link></li>)}
            <li><a href={links.statuto} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-mist transition-colors hover:text-accent">Statuto <ArrowUpRight className="h-3.5 w-3.5" /></a></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.08em] text-fog">RISORSE SCUOLA</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {schoolLinks.map((item) => (
              <li key={item.href + item.label}>
                <a href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noopener noreferrer" : undefined} className="inline-flex items-center gap-1 text-mist transition-colors hover:text-accent">
                  {item.label}{item.external && <ArrowUpRight className="h-3.5 w-3.5" />}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.08em] text-fog">CONTATTI</h2>
          <a href={`mailto:${links.email}`} className="mt-4 inline-flex items-start gap-2 text-sm text-mist transition-colors hover:text-accent">
            <MailIcon className="mt-0.5 h-4 w-4 shrink-0" /><span className="break-all">{links.email}</span>
          </a>
          {(links.facebook || links.instagram) && (
            <div className="mt-4 flex gap-3">
              {links.facebook && <a href={links.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook CGV" className="text-mist transition-colors hover:text-accent"><FacebookIcon className="h-5 w-5" /></a>}
              {links.instagram && <a href={links.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram CGV" className="text-mist transition-colors hover:text-accent"><InstagramIcon className="h-5 w-5" /></a>}
            </div>
          )}
        </div>
      </div>

      <div className="shell border-t border-line">
        <div className="flex flex-col gap-3 py-4 text-xs text-fog sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {links.siteName}</p>
          <div className="flex items-center gap-5">
            <Link href="/admin/login" className="transition-colors hover:text-paper">Accesso amministratori</Link>
            <a href="#top" className="transition-colors hover:text-paper">Torna su</a>
          </div>
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="shell flex flex-col gap-1 py-3 text-[11px] leading-5 text-fog sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p>Realizzato da <a href="https://github.com/chripanz" target="_blank" rel="noopener noreferrer" className="font-medium text-mist hover:text-accent">Christian</a> per il Comitato Genitori Viganò.</p>
          <p>Problemi? <a href="mailto:christian.panzeri@icloud.com" className="font-medium text-mist hover:text-accent">Segnalali via email</a>.</p>
        </div>
      </div>
    </footer>
  );
}
