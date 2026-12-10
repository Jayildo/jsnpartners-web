import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/data";
import { ContactSection } from "@/components/site/contact-section";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.nav.contact,
    description: dict.contact.intro,
    alternates: { canonical: `/${lang}/contact`, languages: { ko: "/ko/contact", en: "/en/contact" } },
  };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const settings = await getSiteSettings();
  return (
    <div className="pt-16 md:pt-20">
      <section className="bg-gold px-[clamp(1.25rem,4vw,3rem)] py-16 text-ink md:py-24">
        <p className="text-xs font-bold tracking-[0.22em] uppercase">{dict.contact.kicker}</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">{dict.contact.title}</h1>
        <p className="mt-6 max-w-xl text-lg">{dict.contact.intro}</p>
      </section>
      <ContactSection locale={lang} dict={dict} settings={settings} />
    </div>
  );
}
