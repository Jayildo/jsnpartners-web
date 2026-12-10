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

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const other: Locale = locale === "ko" ? "en" : "ko";
  const switchHref = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${other}`);

  const links = [
    { href: `/${locale}/about`, label: nav.about, n: "01" },
    { href: `/${locale}/services`, label: nav.services, n: "02" },
    { href: `/${locale}/works`, label: nav.works, n: "03" },
    { href: `/${locale}/about#process`, label: nav.process, n: "04" },
    { href: `/${locale}#partners`, label: nav.partners, n: "05" },
    { href: `/${locale}/contact`, label: nav.contact, n: "06" },
  ];

  const solid = scrolled || open;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "bg-black/75 backdrop-blur-md" : "bg-transparent"}`}>
      <div className="relative z-50 flex h-16 items-center justify-between px-[clamp(1.25rem,4vw,3rem)] md:h-20">
        <Link href={`/${locale}`} className="relative z-10 shrink-0" aria-label="JS & PARTNERS home">
          <Image src="/brand/logo-vivid.png" alt="JS & PARTNERS" width={135} height={35} priority className="h-7 w-auto md:h-8" />
        </Link>
        <div className="flex items-center gap-2 md:gap-4">
          <Link
            href={switchHref}
            hrefLang={other}
            className="relative z-10 px-2 py-2 text-sm font-bold tracking-[0.18em] text-white/80 hover:text-gold"
            aria-label={other === "en" ? "View in English" : "한국어로 보기"}
          >
            {other.toUpperCase()}
          </Link>
          <Link href={`/${locale}/contact`} className="btn btn-gold relative z-10 hidden !min-h-11 !px-5 text-sm sm:inline-flex">
            {nav.cta}
          </Link>
          <button
            type="button"
            className="relative z-10 flex items-center gap-3 py-2 text-sm font-bold tracking-[0.22em] text-white uppercase"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? nav.close : nav.menu}
            <span className="relative block h-3 w-5" aria-hidden>
              <span className={`absolute left-0 h-[1.5px] w-5 bg-gold transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-5 bg-gold transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="site-menu"
        className={`fixed inset-0 z-40 bg-void transition-opacity duration-300 ${open ? "visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
      >
        <nav className="flex h-full flex-col overflow-y-auto px-[clamp(1.25rem,4vw,3rem)] pt-24 pb-12 md:pb-16" aria-label="Primary">
          <ul className="mt-auto">
            {links.map((l, i) => (
              <li key={l.href} className="border-t border-white/15">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline gap-4 py-3 md:gap-8 md:py-4"
                  style={{ transitionDelay: open ? `${i * 40}ms` : "0ms" }}
                >
                  <span className="w-10 font-serif text-xl text-gold italic md:text-2xl">{l.n}</span>
                  <span className="text-[clamp(2rem,6vw,4.5rem)] font-extrabold leading-none tracking-[-0.04em] transition-colors group-hover:text-gold">
                    {l.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/${locale}/contact`} onClick={() => setOpen(false)} className="btn btn-gold mt-8 w-full sm:hidden">
            {nav.cta}
          </Link>
        </nav>
      </div>
    </header>
  );
}
