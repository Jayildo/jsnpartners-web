import type { Dictionary } from "@/lib/dictionary";
import { pick } from "@/lib/i18n";
import type { Locale, SiteSettings } from "@/lib/types";
import { Suspense } from "react";
import { InquiryForm } from "./inquiry-form";
import { InquiryFormWithPreset } from "./inquiry-form-preset";

export function ContactSection({ locale, dict, settings }: { locale: Locale; dict: Dictionary; settings: SiteSettings }) {
  const c = settings.contact;
  const hours = pick(c.hours, locale);
  const items = [
    { label: dict.contact.phone, value: c.phone, href: `tel:${c.phone.replace(/[^0-9+]/g, "")}` },
    { label: dict.contact.email, value: c.email, href: `mailto:${c.email}` },
    c.kakao_url ? { label: dict.contact.kakao, value: dict.contact.kakao, href: c.kakao_url, external: true } : null,
  ].filter((item): item is { label: string; value: string; href: string; external?: boolean } => item !== null);

  return (
    <section id="contact" className="scroll-mt-28 bg-void">
      <div className="grid lg:grid-cols-12">
        <aside className="border-b border-white/15 px-[clamp(1.25rem,4vw,3rem)] py-12 lg:sticky lg:top-20 lg:col-span-4 lg:self-start lg:border-r lg:border-b-0 lg:py-16">
          <p className="text-xs font-bold tracking-[0.22em] text-gold uppercase">{dict.contact.direct}</p>
          <dl className="mt-6 space-y-6">
            {items.map((item) => (
              <div key={item.label}>
                <dt className="text-xs tracking-[0.16em] text-white/50 uppercase">{item.label}</dt>
                <dd className="mt-1 text-xl font-extrabold">
                  <a href={item.href} className="hover:text-gold" {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {item.value}
                    {item.external ? " ↗" : ""}
                  </a>
                </dd>
              </div>
            ))}
            {hours && (
              <div>
                <dt className="text-xs tracking-[0.16em] text-white/50 uppercase">{dict.contact.hours}</dt>
                <dd className="mt-1 font-semibold">{hours}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs tracking-[0.16em] text-white/50 uppercase">{dict.contact.address}</dt>
              <dd className="mt-1 leading-relaxed text-white/80">{pick(c.address, locale)}</dd>
            </div>
          </dl>
          <div className="mt-10 border-t border-white/15 pt-8">
            <p className="text-xs font-bold tracking-[0.22em] text-gold uppercase">{dict.checklist.kicker}</p>
            <p className="mt-2 font-bold">{dict.checklist.title}</p>
            <ol className="mt-4 space-y-2 text-sm text-white/75">
              {dict.checklist.items.map((item, i) => (
                <li key={item} className="flex gap-3">
                  <span className="font-serif text-gold italic">{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        </aside>
        <div id="form" className="scroll-mt-28 px-[clamp(1.25rem,4vw,3rem)] py-12 lg:col-span-8 lg:py-16">
          <Suspense fallback={<InquiryForm locale={locale} dict={dict.form} privacyHref={`/${locale}/privacy`} />}>
            <InquiryFormWithPreset locale={locale} dict={dict.form} privacyHref={`/${locale}/privacy`} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
