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

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/news") {
    return pathname === "/news" || pathname.startsWith("/news/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
