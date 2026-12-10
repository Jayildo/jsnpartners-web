import type { Dictionary } from "@/lib/dictionary";
import { pick } from "@/lib/i18n";
import type { Locale, SiteSettings } from "@/lib/types";
import { Suspense } from "react";
import { InquiryForm } from "./inquiry-form";
import { InquiryFormWithPreset } from "./inquiry-form-preset";
import { SectionHeading } from "./section-heading";

export function ContactSection({ locale, dict, settings, headingLevel = "h2" }: { locale: Locale; dict: Dictionary; settings: SiteSettings; headingLevel?: "h1" | "h2" }) {
  const c = settings.contact;
  const hours = pick(c.hours, locale);
  const items = [
    { label: dict.contact.phone, value: c.phone, href: `tel:${c.phone.replace(/[^0-9+]/g, "")}` },
    { label: dict.contact.email, value: c.email, href: `mailto:${c.email}` },
    c.kakao_url ? { label: dict.contact.kakao, value: "Open chat ↗", href: c.kakao_url, external: true } : null,
  ].filter(Boolean) as { label: string; value: string; href: string; external?: boolean }[];

  return (
    <section id="contact" className="scroll-mt-28 border-t border-white/10 bg-void py-24 md:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          {headingLevel === "h1" ? (
            <div className="max-w-3xl">
              <p className="kicker">{dict.contact.kicker}</p>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] md:text-6xl">{dict.contact.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-white/70">{dict.contact.intro}</p>
            </div>
          ) : (
            <SectionHeading kicker={dict.contact.kicker} title={dict.contact.title} intro={dict.contact.intro} />
          )}

          <div className="mt-12">
            <p className="text-sm font-bold tracking-[0.16em] text-gold uppercase">{dict.contact.direct}</p>
            <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
              {items.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-6 py-4">
                  <dt className="text-sm text-white/60">{item.label}</dt>
                  <dd>
                    <a
                      href={item.href}
                      className="text-lg font-semibold hover:text-gold"
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {item.value}
                    </a>
                  </dd>
                </div>
              ))}
              {hours && (
                <div className="flex items-center justify-between gap-6 py-4">
                  <dt className="text-sm text-white/60">{dict.contact.hours}</dt>
                  <dd className="font-medium">{hours}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-12 border border-white/10 bg-white/[0.03] p-6">
            <p className="kicker">{dict.checklist.kicker}</p>
            <p className="mt-2 font-semibold">{dict.checklist.title}</p>
            <ol className="mt-4 grid grid-cols-1 gap-2 text-sm text-white/75 sm:grid-cols-2">
              {dict.checklist.items.map((item, i) => (
                <li key={item} className="flex gap-3">
                  <span className="font-serif text-gold italic">{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div id="form" className="scroll-mt-24">
          <Suspense fallback={<InquiryForm locale={locale} dict={dict.form} privacyHref={`/${locale}/privacy`} />}>
            <InquiryFormWithPreset locale={locale} dict={dict.form} privacyHref={`/${locale}/privacy`} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
