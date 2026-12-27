import Link from "next/link";
import { cookies } from "next/headers";
import { getAdminFromRequest } from "@/lib/auth";
import { q } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/ui";
import { RebuildCacheButton } from "@/components/admin/rebuild-cache-button";
import {
  ArrowRight,
  ImageIcon,
  LayersIcon,
  MenuIcon,
  NewspaperIcon,
  PlusIcon,
  ScrollTextIcon,
  SettingsIcon,
  UserCogIcon,
} from "@/components/public/icons";

async function safeList(sql: string): Promise<any[]> {
  try {
    return await q<any>(sql);
  } catch {
    return [];
  }
}

export default async function Dashboard() {
  const session = await getAdminFromRequest(await cookies()).catch(() => null);
  const isSuperAdmin = Number(session?.admin.is_superadmin) === 1;
  const [contents, news, media, admins] = await Promise.all([
    safeList(`SELECT id, status FROM contents`),
    safeList(`SELECT id, status FROM news_articles`),
    safeList(`SELECT id, kind FROM media`),
    isSuperAdmin ? safeList(`SELECT id, is_active FROM admins`) : Promise.resolve([]),
  ]);

  const publishedContents = contents.filter(
    (c) => c.status === "published",
  ).length;
  const publishedNews = news.filter((n) => n.status === "published").length;
  const activeAdmins = admins.filter((a) => a.is_active).length;

  const stats = [
    {
      label: "Contenuti",
      value: contents.length,
      note: `${publishedContents} pubblicati`,
      href: "/admin/contents",
    },
    {
      label: "News",
      value: news.length,
      note: `${publishedNews} pubblicate`,
      href: "/admin/news",
    },
    {
      label: "Verbali",
      value: media.filter((item) => item.kind === "verbale").length,
      note: "documenti pubblicati",
      href: "/admin/media",
    },
    ...(isSuperAdmin ? [{
      label: "Amministratori",
      value: admins.length,
      note: `${activeAdmins} attivi`,
      href: "/admin/admins",
    }] : []),
  ];

  const actions = [
    {
      href: "/admin/navbar",
      title: "Navbar del sito",
      text: "Modifica le voci e il pulsante del menu pubblico.",
      icon: MenuIcon,
    },
    {
      href: "/admin/contents/new",
      title: "Nuovo contenuto",
      text: "Crea una pagina o una sezione del sito.",
      icon: PlusIcon,
    },
    {
      href: "/admin/news/new",
      title: "Nuova notizia",
      text: "Pubblica un'iniziativa, una comunicazione o un avviso.",
      icon: NewspaperIcon,
    },
    {
      href: "/admin/media",
      title: "Carica un verbale",
      text: "Aggiungi un documento all’archivio pubblico dei verbali.",
      icon: ImageIcon,
    },
    {
      href: "/admin/files",
      title: "Gestisci i file",
      text: "Carica documenti richiamabili nelle pagine e nelle notizie.",
      icon: LayersIcon,
    },
    {
      href: "/admin/settings",
      title: "Impostazioni del sito",
      text: "Email, social, link alla scuola e stato del Mercatino.",
      icon: SettingsIcon,
    },
    ...(isSuperAdmin ? [{
      href: "/admin/admins",
      title: "Amministratori",
      text: "Gestisci chi può accedere al pannello.",
      icon: UserCogIcon,
    }] : []),
    {
      href: "/admin/logs",
      title: "Log attività",
      text: "Controlla le operazioni registrate.",
      icon: ScrollTextIcon,
    },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Panoramica"
        title="Dashboard"
        description="Da qui gestisci tutto ciò che compare sul sito pubblico."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.href}
            href={stat.href}
            className="panel panel-hover group flex flex-col p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[11px] leading-4 text-fog">
                {stat.label}
              </p>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 text-fog transition-colors duration-150 group-hover:text-paper"
              />
            </div>
            <p className="mt-3 font-serif text-[2.5rem] leading-none text-paper">
              {stat.value}
            </p>
            <p className="mt-2 text-xs text-mist">{stat.note}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="panel p-6 sm:p-7">
          <p className="eyebrow">Scorciatoie</p>
          <h2 className="mt-4 font-serif text-[1.9rem] leading-tight text-paper">
            Azioni rapide
          </h2>
          <ul className="mt-5 divide-y divide-line/70 border-y border-line">
            {actions.map((action) => (
              <li key={action.href}>
                <Link
                  href={action.href}
                  className="group flex items-center gap-3.5 px-1 py-3.5 transition-colors duration-150 hover:bg-surface-2/40"
                >
                  <action.icon className="h-[18px] w-[18px] shrink-0 text-fog" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-paper">
                      {action.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-fog">
                      {action.text}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-fog transition-colors duration-150 group-hover:text-paper"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-6 sm:p-7">
          <p className="eyebrow">Cache</p>
          <h2 className="mt-4 font-serif text-[1.9rem] leading-tight text-paper">
            Cache pubblica
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            Le pagine pubbliche leggono esclusivamente lo snapshot versionato
            su KV, mai il database.
          </p>
          <div className="mt-5">
            <RebuildCacheButton />
          </div>
        </section>
      </div>

      <p className="font-mono text-[11px] leading-4 text-fog">
        Comitato Genitori · I.T.S. Francesco Viganò · Merate
      </p>
    </div>
  );
}
