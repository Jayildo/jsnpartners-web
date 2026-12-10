import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale } from "@/lib/i18n";
import { getPublishedWorks } from "@/lib/data";
import { WorksBrowser } from "@/components/site/works-browser";

export async function generateMetadata({ params }: PageProps<"/[lang]/works">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.works.indexTitle,
    description: dict.works.indexIntro,
    alternates: { canonical: `/${lang}/works`, languages: { ko: "/ko/works", en: "/en/works" } },
  };
}

export default async function WorksPage({ params }: PageProps<"/[lang]/works">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const works = await getPublishedWorks();

  return (
    <section className="pb-28 pt-32 md:pt-40">
      <div className="container-x">
        <p className="kicker">{dict.works.kicker}</p>
        <h1 className="mt-4 text-5xl font-extrabold tracking-[-0.045em] md:text-7xl">{dict.works.indexTitle}</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/70">{dict.works.indexIntro}</p>
        <WorksBrowser works={works} locale={lang} dict={dict} />
      </div>
    </section>
  );
}
