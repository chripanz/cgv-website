"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Monogram } from "@/components/public/brand";
import {
  ArrowUpRight,
  CloseIcon,
  DashboardIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LayersIcon,
  MenuIcon,
  NewspaperIcon,
  ScrollTextIcon,
  SettingsIcon,
  UserCogIcon,
  UsersIcon,
} from "@/components/public/icons";
import { LogoutButton } from "./logout-button";

type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

const NAV_GROUPS: {
  label: string;
  items: { href: string; label: string; icon: IconComponent }[];
}[] = [
  {
    label: "Panoramica",
    items: [
      { href: "/admin/dashboard", label: "Dashboard", icon: DashboardIcon },
    ],
  },
  {
    label: "Contenuti",
    items: [
      { href: "/admin/contents", label: "Contenuti", icon: LayersIcon },
      { href: "/admin/navbar", label: "Navbar", icon: MenuIcon },
      { href: "/admin/news", label: "News", icon: NewspaperIcon },
      { href: "/admin/people", label: "Persone", icon: UsersIcon },
      { href: "/admin/media", label: "Verbali", icon: ScrollTextIcon },
      { href: "/admin/files", label: "File", icon: FileTextIcon },
    ],
  },
  {
    label: "Sistema",
    items: [
      { href: "/admin/admins", label: "Amministratori", icon: UserCogIcon },
      { href: "/admin/password", label: "La mia password", icon: UserCogIcon },
      { href: "/admin/settings", label: "Impostazioni", icon: SettingsIcon },
      { href: "/admin/logs", label: "Log attività", icon: ScrollTextIcon },
      { href: "/admin/docs", label: "Documentazione", icon: LayersIcon },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function currentSection(pathname: string): string {
  return ALL_ITEMS.find((item) => isActive(pathname, item.href))?.label ?? "Pannello";
}

function NavList({
  pathname,
  isSuperAdmin,
  mustChangePassword,
  onNavigate,
}: {
  pathname: string;
  isSuperAdmin: boolean;
  mustChangePassword: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav
      className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      aria-label="Navigazione pannello"
    >
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 font-mono text-[11px] leading-4 text-fog">
            {group.label}
          </p>
          <ul className="mt-2 space-y-0.5">
            {group.items.filter((item) => (!mustChangePassword || item.href === "/admin/password") && (item.href !== "/admin/admins" || isSuperAdmin)).map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                      active
                        ? "bg-surface-2 font-medium text-paper"
                        : "text-mist hover:bg-surface hover:text-paper"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-accent"
                      />
                    )}
                    <item.icon className="h-[18px] w-[18px] shrink-0 text-fog" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarBrand() {
  return (
    <div className="flex h-16 items-center gap-3 border-b border-line px-5">
      <Monogram />
      <div className="leading-none">
        <p className="text-sm font-medium text-paper">CGV Admin</p>
        <p className="mt-1.5 font-mono text-[11px] leading-none text-fog">
          Pannello di controllo
        </p>
      </div>
    </div>
  );
}

export function AdminShell({
  username,
  isSuperAdmin,
  mustChangePassword,
  children,
}: {
  username: string;
  isSuperAdmin: boolean;
  mustChangePassword: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/admin";
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-night text-paper lg:flex">
      {/* Sidebar desktop */}
      <aside className="hidden w-[264px] shrink-0 flex-col border-r border-line bg-night-2 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <SidebarBrand />
        <NavList pathname={pathname} isSuperAdmin={isSuperAdmin} mustChangePassword={mustChangePassword} />
        <div className="border-t border-line p-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-sm text-mist transition-colors duration-150 hover:border-line-strong hover:text-paper"
          >
            <span className="inline-flex items-center gap-2">
              <ExternalLinkIcon className="h-4 w-4" />
              Vedi il sito
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-fog" />
          </Link>
          <p className="mt-3 px-1 font-mono text-[11px] leading-4 text-fog">
            CGV · Viganò Merate
          </p>
        </div>
      </aside>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Chiudi menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-night/80"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-line bg-night-2">
            <div className="flex items-center justify-between border-b border-line pr-3">
              <SidebarBrand />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Chiudi menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-mist transition-colors duration-150 hover:border-line-strong hover:text-paper"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <NavList
              pathname={pathname}
              isSuperAdmin={isSuperAdmin}
              mustChangePassword={mustChangePassword}
              onNavigate={() => setMobileOpen(false)}
            />
            <div className="border-t border-line p-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-sm text-mist transition-colors duration-150 hover:border-line-strong hover:text-paper"
              >
                <span className="inline-flex items-center gap-2">
                  <ExternalLinkIcon className="h-4 w-4" />
                  Vedi il sito
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-fog" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Colonna principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-line bg-night">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Apri menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-paper transition-colors duration-150 hover:border-line-strong hover:bg-surface lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <p className="truncate font-mono text-[11px] leading-4 text-fog">
                <span className="text-mist">Admin</span>
                <span className="mx-2 text-line-strong">/</span>
                {currentSection(pathname)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/"
                className="hidden items-center gap-1.5 px-2 py-1.5 text-xs text-mist transition-colors duration-150 hover:text-paper sm:inline-flex"
              >
                Vedi il sito
                <ArrowUpRight className="h-3.5 w-3.5 text-fog" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface py-1 pl-1 pr-3">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-night-2 font-mono text-[11px] font-medium text-mist">
                  {(username || "a").slice(0, 2).toLowerCase()}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs font-medium text-paper sm:inline">
                  {username}
                </span>
              </span>
              <LogoutButton />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-[1160px] space-y-7">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
