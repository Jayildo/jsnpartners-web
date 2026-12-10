import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { field, hasLocale } from "@/lib/i18n";
import { getPublishedWorks } from "@/lib/data";
import { WORK_CATEGORIES, type WorkCategory } from "@/lib/types";
import { WorkCard } from "@/components/site/work-card";

const isCategory = (v: string): v is WorkCategory => (WORK_CATEGORIES as readonly string[]).includes(v);

export function generateStaticParams() {
  return WORK_CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[category]">): Promise<Metadata> {
  const { lang, category } = await params;
  if (!hasLocale(lang) || !isCategory(category)) return {};
  const item = getDictionary(lang).services.items.find((s) => s.key === category)!;
  return {
    title: item.title,
    description: item.body,
    alternates: {
      canonical: `/${lang}/services/${category}`,
      languages: { ko: `/ko/services/${category}`, en: `/en/services/${category}` },
    },
  };
}

/** One service: what we do for this kind of event, then every published event of that kind as proof. */
export default async function ServicePage({ params }: PageProps<"/[lang]/services/[category]">) {
  const { lang, category } = await params;
  if (!hasLocale(lang) || !isCategory(category)) notFound();
  const dict = getDictionary(lang);
  const items = dict.services.items;
  const index = items.findIndex((s) => s.key === category);
  const item = items[index];
  const works = (await getPublishedWorks()).filter((w) => w.category === category);

  // A photo strip drawn from every event in this category: covers first, then gallery shots.
  const photos = [...works.map((w) => w.cover_url), ...works.flatMap((w) => w.gallery.slice(0, 3))]
    .filter((src): src is string => Boolean(src))
    .slice(0, 6);
  const heroPhoto = photos[0];

  return (
    <>
      <section className="relative overflow-hidden bg-void pb-16 pt-32 text-white md:pb-24 md:pt-44">
        {heroPhoto && <Image src={heroPhoto} alt="" fill priority sizes="100vw" className="object-cover brightness-[0.45]" />}
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/75 to-void/45" />
        <div className="container-x relative">
          <Link href={`/${lang}#services`} className="text-sm font-semibold text-white/70 hover:text-gold">
            ← {dict.services.page.back}
          </Link>
          <p className="mt-8 font-serif text-4xl text-gold italic">{String(index + 1).padStart(2, "0")}</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.04em] md:text-7xl">{item.title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-white/80">{item.lead}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${lang}/contact?type=${index}#form`} className="btn btn-gold sm:px-8">
              {dict.services.page.ctaButton} →
            </Link>
            {works.length > 0 && (
              <a href="#works" className="btn btn-outline sm:px-8">
                {dict.services.page.works} {works.length}
                {dict.services.count} ↓
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="kicker">{dict.services.page.handles}</h2>
            <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
              {item.handles.map((h) => (
                <li key={h} className="flex items-center gap-3 py-4 text-lg font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </div>
          {photos.length > 0 && (
            <div className="lg:col-span-8">
              <h2 className="kicker">{dict.services.page.photos}</h2>
              <div className="mt-6 grid grid-cols-2 gap-1.5 md:grid-cols-3">
                {photos.map((src, i) => (
                  <div key={`${src}-${i}`} className="relative aspect-[4/3] overflow-hidden bg-void-3">
                    <Image src={src} alt="" fill sizes="(min-width: 768px) 28vw, 50vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="works" className="scroll-mt-28 border-t border-white/10 bg-void-2 py-20 md:py-28">
        <div className="container-x">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            {dict.services.page.works} <span className="text-gold">{works.length}</span>
          </h2>
          {works.length ? (
            <div className="mt-12 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((w) => (
                <div key={w.id}>
                  <WorkCard work={w} locale={lang} dict={dict} />
                  {field(w, "summary", lang) && <p className="mt-3 px-1 leading-relaxed text-white/70">{field(w, "summary", lang)}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-10 text-white/70">{dict.services.page.empty}</p>
          )}
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container-x">
          <div className="flex flex-col items-start gap-5 border border-gold/40 bg-gold/10 p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <p className="text-xl font-extrabold md:text-3xl">{dict.services.page.cta}</p>
            <Link href={`/${lang}/contact?type=${index}#form`} className="btn btn-gold shrink-0">
              {dict.services.page.ctaButton} →
            </Link>
          </div>
          <h2 className="kicker mt-20">{dict.services.page.others}</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {items
              .filter((s) => s.key !== category)
              .map((s) => (
                <li key={s.key}>
                  <Link href={`/${lang}/services/${s.key}`} className="inline-block rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-gold hover:text-gold">
                    {s.title}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
