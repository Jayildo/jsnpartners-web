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
    <section id="contact" className="scroll-mt-20 bg-paper-2 py-24 md:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          {headingLevel === "h1" ? (
            <div className="max-w-3xl">
              <p className="kicker">{dict.contact.kicker}</p>
              <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight md:text-6xl">{dict.contact.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-ink/65">{dict.contact.intro}</p>
            </div>
          ) : (
            <SectionHeading kicker={dict.contact.kicker} title={dict.contact.title} intro={dict.contact.intro} />
          )}

          <div className="mt-12">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink/50">{dict.contact.direct}</p>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {items.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-6 py-4">
                  <dt className="text-sm text-ink/55">{item.label}</dt>
                  <dd>
                    <a
                      href={item.href}
                      className="text-lg font-semibold hover:text-gold-dark"
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {item.value}
                    </a>
                  </dd>
                </div>
              ))}
              {hours && (
                <div className="flex items-center justify-between gap-6 py-4">
                  <dt className="text-sm text-ink/55">{dict.contact.hours}</dt>
                  <dd className="font-medium">{hours}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-12 rounded-2xl border border-line bg-white/60 p-6">
            <p className="kicker !text-base">{dict.checklist.kicker}</p>
            <p className="mt-2 font-semibold">{dict.checklist.title}</p>
            <ol className="mt-4 grid grid-cols-1 gap-2 text-sm text-ink/70 sm:grid-cols-2">
              {dict.checklist.items.map((item, i) => (
                <li key={item} className="flex gap-3">
                  <span className="font-serif text-gold-dark italic">{String(i + 1).padStart(2, "0")}</span>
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
