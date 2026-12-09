"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { signOut } from "@/lib/actions/admin";

const ITEMS = [
  { href: "/admin", label: "대시보드", exact: true },
  { href: "/admin/inquiries", label: "문의함" },
  { href: "/admin/works", label: "포트폴리오" },
  { href: "/admin/clients", label: "고객사 · 협력사" },
  { href: "/admin/settings", label: "사이트 설정" },
];

export function AdminNav() {
  // usePathname is request data in dynamic routes; the fallback renders the same menu without highlighting.
  return (
    <Suspense fallback={<NavView pathname="" />}>
      <NavWithPath />
    </Suspense>
  );
}

function NavWithPath() {
  return <NavView pathname={usePathname() ?? ""} />;
}

function NavView({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="sticky top-0 z-20 bg-ink text-white lg:h-screen">
      <div className="flex h-14 items-center justify-between px-5 lg:h-20">
        <Link href="/admin" className="font-serif text-xl text-gold italic">
          JS &amp; PARTNERS
        </Link>
        <button type="button" className="rounded px-2 py-1 text-sm text-white/70 lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? "닫기" : "메뉴"}
        </button>
      </div>
      <nav className={`${open ? "block" : "hidden"} border-t border-white/10 px-3 pb-4 lg:block lg:border-0`}>
        <ul className="space-y-1 pt-3">
          {ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-[0.95rem] ${isActive(item.href, item.exact) ? "bg-white/10 font-semibold text-white" : "text-white/65 hover:text-white"}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-1 border-t border-white/10 pt-4 text-sm">
          <a href="/ko" target="_blank" className="block rounded-lg px-3 py-2 text-white/65 hover:text-white">
            사이트 보기 ↗
          </a>
          <form action={signOut}>
            <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-white/65 hover:text-white">
              로그아웃
            </button>
          </form>
        </div>
      </nav>
    </aside>
  );
}
