export type NavLink = {
  href: string;
  label: string;
  children?: NavLink[];
};

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/page/chi-siamo", label: "Chi siamo" },
  { href: "/news", label: "Notizie" },
  { href: "/page/verbali", label: "Verbali" },
  { href: "/page/mercatino", label: "Mercatino libri" },
  { href: "/page/cdi", label: "CDI" },
];

export type HomeNavbarConfig = {
  links: { label: string; href: string }[];
  cta: { label: string; mobileLabel: string; href: string } | null;
};

export const DEFAULT_HOME_NAVBAR: HomeNavbarConfig = {
  links: NAV_LINKS.map(({ label, href }) => ({ label, href })),
  cta: { label: "Contatti", mobileLabel: "Partecipa al Comitato", href: "/page/contatti" },
};

function validLabel(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 60;
}

function validDestination(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 300 || /[\s\\]/.test(value)) return false;
  if (/^\/(?!\/)/.test(value)) return true;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch { return false; }
}

export function isHomeNavbarConfig(value: unknown): value is HomeNavbarConfig {
  if (!value || typeof value !== "object" || !("links" in value) || !("cta" in value)) return false;
  const { links, cta } = value;
  if (!Array.isArray(links) || links.length < 1 || links.length > 8) return false;
  if (!links.every((link: unknown) => !!link && typeof link === "object" && "label" in link && "href" in link && validLabel(link.label) && validDestination(link.href))) return false;
  if (new Set(links.map((link: { href: string }) => link.href)).size !== links.length) return false;
  if (cta === null) return true;
  return !!cta && typeof cta === "object" && "label" in cta && "mobileLabel" in cta && "href" in cta && validLabel(cta.label) && validLabel(cta.mobileLabel) && validDestination(cta.href);
}

export function parseHomeNavbar(value?: string | null): HomeNavbarConfig {
  try {
    const config: unknown = JSON.parse(value ?? "null");
    if (isHomeNavbarConfig(config)) return config;
  } catch { /* Use the existing navigation until configured. */ }
  return DEFAULT_HOME_NAVBAR;
}

export function isActivePath(pathname: string, href: string): boolean {
  if (!href.startsWith("/")) return false;
  href = href.split(/[?#]/, 1)[0];
  if (href === "/") return pathname === "/";
  if (href === "/news") {
    return pathname === "/news" || pathname.startsWith("/news/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
