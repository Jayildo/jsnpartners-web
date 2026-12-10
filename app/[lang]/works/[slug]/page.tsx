import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDictionary } from "@/lib/dictionary";
import { field, hasLocale } from "@/lib/i18n";
import { getPublishedWork, getPublishedWorks } from "@/lib/data";
import { WorkCard } from "@/components/site/work-card";

export async function generateStaticParams() {
  const works = await getPublishedWorks();
  // Cache Components requires at least one entry; the placeholder resolves to a 404.
  return works.length ? works.map((w) => ({ slug: w.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/works/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const work = await getPublishedWork(slug);
  if (!work) return {};
  const title = field(work, "title", lang);
  const description = field(work, "summary", lang);
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/works/${slug}`, languages: { ko: `/ko/works/${slug}`, en: `/en/works/${slug}` } },
    openGraph: { title, description, images: work.cover_url ? [{ url: work.cover_url }] : undefined },
  };
}

export default function WorkPage(props: PageProps<"/[lang]/works/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-void" />}>
      <WorkDetail {...props} />
    </Suspense>
  );
}

async function WorkDetail({ params }: PageProps<"/[lang]/works/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const works = await getPublishedWorks();
  const work = works.find((w) => w.slug === slug);
  if (!work) notFound();

  const t = (name: string) => field(work, name, lang);
  const facts = [
    { label: dict.works.facts.category, value: dict.categories[work.category] },
    { label: dict.works.facts.host, value: t("host") },
    { label: dict.works.facts.date, value: t("date_label") },
    { label: dict.works.facts.venue, value: t("venue") },
    { label: dict.works.facts.participants, value: t("participants") },
    { label: dict.works.facts.scope, value: t("scope") },
  ].filter((f) => f.value);
  const story = t("story");
  const more = works.filter((w) => w.slug !== work.slug).slice(0, 4);

  return (
    <article>
      <header className="relative flex min-h-[100svh] items-end overflow-hidden bg-void text-white">
        {work.cover_url && <Image src={work.cover_url} alt="" fill priority sizes="100vw" className="object-cover brightness-75" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/60" />
        <div className="relative w-full px-[clamp(1.25rem,4vw,3rem)] pt-32 pb-12 md:pb-16">
          <Link href={`/${lang}/works`} className="text-sm font-bold tracking-[0.16em] text-gold uppercase">
            ← {dict.works.back}
          </Link>
          <p className="kicker mt-8">{dict.categories[work.category]}</p>
          <h1 className="mt-4 max-w-5xl text-[clamp(2.8rem,6.5vw,6.5rem)] leading-[0.96] font-extrabold tracking-[-0.05em]">{t("title")}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{t("summary")}</p>
        </div>
      </header>

      <div className="grid lg:grid-cols-12">
        <aside className="border-b border-white/15 px-[clamp(1.25rem,4vw,3rem)] py-10 lg:col-span-4 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
          <dl className="divide-y divide-white/15 border-y border-white/15 lg:sticky lg:top-28">
            {facts.map((f) => (
              <div key={f.label} className="py-4">
                <dt className="text-xs font-bold tracking-[0.16em] text-gold uppercase">{f.label}</dt>
                <dd className="mt-1 text-lg font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <div className="px-[clamp(1.25rem,4vw,3rem)] py-12 lg:col-span-8 lg:py-16">
          {story && (
            <section>
              <h2 className="kicker">{dict.works.story}</h2>
              <div className="mt-6 max-w-2xl space-y-5 text-lg leading-[1.85] text-white/80 whitespace-pre-line">{story}</div>
            </section>
          )}
        </div>
      </div>

      {work.gallery.length > 0 && (
        <section className="border-t border-white/15 py-6">
          <h2 className="kicker px-[clamp(1.25rem,4vw,3rem)] py-6">{dict.works.gallery}</h2>
          <div className="space-y-3 px-3">
            {work.gallery.map((src, i) => (
              <div
                key={src}
                className={`relative overflow-hidden bg-void-3 ${i % 2 === 0 ? "aspect-[16/9] lg:mr-[8%]" : "aspect-[16/10] lg:ml-[14%]"}`}
              >
                <Image src={src} alt={`${t("title")} ${i + 1}`} fill sizes="100vw" className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-gold px-[clamp(1.25rem,4vw,3rem)] py-16 text-ink md:py-20">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <p className="max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)] leading-[1] font-extrabold tracking-[-0.04em]">{dict.works.cta}</p>
          <Link href={`/${lang}/contact`} className="btn btn-dark shrink-0">
            {dict.works.ctaButton} →
          </Link>
        </div>
      </section>

      {more.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="flex items-end justify-between px-[clamp(1.25rem,4vw,3rem)]">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{dict.works.more}</h2>
            <Link href={`/${lang}/works`} className="text-sm font-bold tracking-[0.16em] text-gold uppercase">
              {dict.works.all} →
            </Link>
          </div>
          <div className="mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-4">
            {more.map((w) => (
              <div key={w.id} className="w-[78vw] shrink-0 snap-start sm:w-[42vw] lg:w-[28vw]">
                <WorkCard work={w} locale={lang} dict={dict} tall />
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
