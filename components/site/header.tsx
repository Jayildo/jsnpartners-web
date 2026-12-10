"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/types";

export function Header({ locale, nav }: { locale: Locale; nav: Dictionary["nav"] }) {
  const pathname = usePathname() ?? `/${locale}`;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const other: Locale = locale === "ko" ? "en" : "ko";
  const switchHref = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${other}`);

  const links = [
    { href: `/${locale}#about`, label: nav.about },
    { href: `/${locale}#services`, label: nav.services },
    { href: `/${locale}/works`, label: nav.works },
    { href: `/${locale}#partners`, label: nav.partners },
    { href: `/${locale}/contact`, label: nav.contact },
  ];

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        solid ? "border-b border-white/10 bg-black/72 backdrop-blur-md" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between md:h-20">
        <Link href={`/${locale}`} className="relative z-10 shrink-0" aria-label="JS & PARTNERS home">
          <Image src="/brand/logo-vivid.png" alt="JS & PARTNERS" width={135} height={35} priority className="h-7 w-auto md:h-8" />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[0.95rem] font-semibold text-white/80 transition-colors hover:text-gold">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href={switchHref}
            hrefLang={other}
            className="rounded-full px-3 py-2 text-sm font-bold tracking-wide text-white/70 transition-colors hover:text-gold"
            aria-label={other === "en" ? "View in English" : "한국어로 보기"}
          >
            {other.toUpperCase()}
          </Link>
          <Link href={`/${locale}/contact`} className="btn btn-gold hidden !min-h-11 !px-5 text-sm sm:inline-flex">
            {nav.cta}
          </Link>
          <button
            type="button"
            className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.close : nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-0 top-16 bg-void transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav className="container-x flex flex-col pt-6" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-white/10 py-5 text-2xl font-extrabold tracking-tight text-white">
              {l.label}
            </Link>
          ))}
          <Link href={`/${locale}/contact`} onClick={() => setOpen(false)} className="btn btn-gold mt-8 w-full">
            {nav.cta}
          </Link>
        </nav>
      </div>
    </header>
  );
}
