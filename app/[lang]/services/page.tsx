import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceRows } from "@/components/site/service-rows";
import { getDictionary } from "@/lib/dictionary";
import { getPublishedWorks } from "@/lib/data";
import { hasLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.services.title,
    description: dict.services.intro,
    alternates: { canonical: `/${lang}/services`, languages: { ko: "/ko/services", en: "/en/services" } },
  };
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const works = await getPublishedWorks();

  return (
    <section className="pt-32 pb-20 md:pt-44 md:pb-28">
      <div className="px-[clamp(1.25rem,4vw,3rem)] pb-10">
        <p className="kicker">{dict.services.kicker}</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.96] font-extrabold tracking-[-0.05em]">{dict.services.title}</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{dict.services.intro}</p>
      </div>
      <ServiceRows locale={lang} items={dict.services.items} works={works} />
    </section>
  );
}
