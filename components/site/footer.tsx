import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { pick } from "@/lib/i18n";
import type { Locale, SiteSettings } from "@/lib/types";

export function Footer({ locale, dict, settings }: { locale: Locale; dict: Dictionary; settings: SiteSettings }) {
  const { contact, company, social } = settings;
  const socials = [
    { href: social.instagram, label: "Instagram" },
    { href: social.youtube, label: "YouTube" },
    { href: social.linkedin, label: "LinkedIn" },
    { href: social.blog, label: "Blog" },
  ].filter((s) => s.href);
  const ceo = pick(company.ceo, locale);
  const links = [
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/works`, label: dict.nav.works },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <footer className="border-t border-gold bg-void pb-28 text-white/70 lg:pb-16">
      <div className="px-[clamp(1.25rem,4vw,3rem)] pt-12 md:pt-16">
        <p className="text-[clamp(3.4rem,12vw,9rem)] leading-[0.82] font-extrabold tracking-[-0.06em] text-white">
          JS &
          <br />
          PARTNERS
        </p>
        <p className="mt-6 max-w-md text-sm leading-relaxed md:text-base">{dict.meta.description}</p>
      </div>
      <div className="mt-12 grid gap-10 border-t border-white/15 px-[clamp(1.25rem,4vw,3rem)] py-10 md:grid-cols-12">
        <nav className="md:col-span-4" aria-label="Footer">
          <p className="kicker">{dict.nav.menu}</p>
          <ul className="mt-4 space-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-lg font-bold text-white hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="kicker">{dict.contact.direct}</p>
          <p className="mt-4 text-2xl font-extrabold text-white">
            <a href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`} className="hover:text-gold">
              {contact.phone}
            </a>
          </p>
          <p className="mt-2">
            <a href={`mailto:${contact.email}`} className="hover:text-gold">
              {contact.email}
            </a>
          </p>
          {contact.kakao_url && (
            <p className="mt-2">
              <a href={contact.kakao_url} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {dict.contact.kakao} ↗
              </a>
            </p>
          )}
        </div>
        <div className="md:col-span-4">
          <p className="kicker">{dict.contact.address}</p>
          <p className="mt-4 leading-relaxed">{pick(contact.address, locale)}</p>
          {contact.map_url && (
            <p className="mt-2">
              <a href={contact.map_url} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {dict.contact.map} ↗
              </a>
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t border-white/15 px-[clamp(1.25rem,4vw,3rem)] py-6 text-xs md:flex-row md:items-center md:justify-between">
        <p>
          {dict.footer.company} {pick(company.name, locale)}
          {ceo && (
            <>
              {" "}
              · {dict.footer.ceo} {ceo}
            </>
          )}
          {company.business_number && (
            <>
              {" "}
              · {dict.footer.business} {company.business_number}
            </>
          )}
        </p>
        <div className="flex flex-wrap gap-5">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
              {s.label}
            </a>
          ))}
          <Link href={`/${locale}/privacy`} className="font-semibold text-white hover:text-gold">
            {dict.footer.privacy}
          </Link>
          <span>© JS & PARTNERS. {dict.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
}
