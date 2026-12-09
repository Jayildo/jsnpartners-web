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
    <div className="bg-ink pt-16 md:pt-20">
      <ContactSection locale={lang} dict={dict} settings={settings} headingLevel="h1" />
    </div>
  );
}
