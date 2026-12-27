"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLockup } from "./brand";
import { CloseIcon, MenuIcon } from "./icons";
import { isActivePath, type HomeNavbarConfig } from "./navigation";

export function Navbar({ config }: { config: HomeNavbarConfig }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    };
    let previousY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > previousY) setOpen(false);
      previousY = currentY;
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutsidePointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutsidePointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="site-header sticky top-0 z-50 border-b border-line bg-surface/93 backdrop-blur-sm">
      <div className="shell flex min-h-[76px] items-center justify-between gap-5">
        <BrandLockup compact />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigazione principale">
          {config.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
              className="site-nav-link px-3 py-3 text-[13px] font-medium"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {config.cta && <Link href={config.cta.href} className="hidden border border-accent bg-accent px-4 py-2.5 text-[13px] font-semibold uppercase text-accent-ink transition-colors hover:bg-accent-hover sm:inline-flex">
            {config.cta.label}
          </Link>}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Chiudi menu" : "Apri menu"}
            className="inline-flex h-10 w-10 items-center justify-center border border-line-strong text-paper transition-colors hover:border-accent lg:hidden"
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-lg lg:hidden" aria-label="Navigazione mobile">
          <div className="shell flex flex-col py-2">
            {config.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
                className="border-b border-line py-3.5 text-base font-medium"
              >
                {link.label}
              </Link>
            ))}
            {config.cta && <Link href={config.cta.href} onClick={() => setOpen(false)} className="mt-4 mb-2 inline-flex justify-center bg-accent px-4 py-3 text-sm font-semibold text-accent-ink">
              {config.cta.mobileLabel}
            </Link>}
          </div>
        </nav>
      )}
    </header>
  );
}
