import Image from "next/image";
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

  return (
    <footer className="border-t-2 border-gold bg-void pb-28 pt-16 text-white/65 lg:pb-16">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-10 border-b border-white/10 pb-12 md:flex-row">
          <div className="max-w-sm">
            <Image src="/brand/logo-vivid.png" alt="JS & PARTNERS" width={135} height={35} className="h-8 w-auto" />
            <p className="mt-5 text-sm leading-relaxed">{dict.meta.description}</p>
          </div>
          <div className="grid gap-8 text-sm sm:grid-cols-2 md:gap-16">
            <div className="space-y-2">
              <p className="text-white">{dict.contact.direct}</p>
              <p>
                <a href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`} className="hover:text-gold">
                  {contact.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${contact.email}`} className="hover:text-gold">
                  {contact.email}
                </a>
              </p>
              {contact.kakao_url && (
                <p>
                  <a href={contact.kakao_url} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                    {dict.contact.kakao}
                  </a>
                </p>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-white">{dict.contact.address}</p>
              <p className="leading-relaxed">{pick(contact.address, locale)}</p>
              {contact.map_url && (
                <p>
                  <a href={contact.map_url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-gold hover:underline">
                    {dict.contact.map} ↗
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 pt-8 text-xs leading-relaxed md:flex-row md:items-center md:justify-between">
          <p>
            {dict.footer.company} {pick(company.name, locale)}
            {ceo && <> · {dict.footer.ceo} {ceo}</>}
            {company.business_number && <> · {dict.footer.business} {company.business_number}</>}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {s.label}
              </a>
            ))}
            <Link href={`/${locale}/privacy`} className="font-semibold text-white/80 hover:text-gold">
              {dict.footer.privacy}
            </Link>
            <span>© JS & PARTNERS. {dict.footer.rights}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
