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
  const more = works.filter((w) => w.slug !== work.slug).slice(0, 3);

  return (
    <article>
      <header className="relative flex min-h-[78svh] items-end overflow-hidden bg-void text-white">
        {work.cover_url && <Image src={work.cover_url} alt="" fill priority sizes="100vw" className="object-cover brightness-75" />}
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-void/35" />
        <div className="container-x relative pb-14 pt-32 md:pb-20">
          <Link href={`/${lang}/works`} className="text-sm font-semibold text-white/70 hover:text-gold">
            ← {dict.works.back}
          </Link>
          <p className="kicker mt-8">{dict.categories[work.category]}</p>
          <h1 className="mt-4 max-w-5xl text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] md:text-7xl">{t("title")}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">{t("summary")}</p>
        </div>
      </header>

      <div className="container-x grid gap-14 py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20 lg:py-28">
        <aside>
          <dl className="divide-y divide-white/10 border-y border-white/10 lg:sticky lg:top-28">
            {facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[6.5rem_1fr] gap-4 py-4 text-[0.95rem]">
                <dt className="text-xs font-bold tracking-[0.14em] text-gold uppercase">{f.label}</dt>
                <dd className="font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <div>
          {story && (
            <section>
              <h2 className="kicker">{dict.works.story}</h2>
              <div className="mt-5 space-y-5 text-lg leading-[1.85] text-white/80 whitespace-pre-line">{story}</div>
            </section>
          )}
          {work.gallery.length > 0 && (
            <section className={story ? "mt-16" : ""}>
              <h2 className="kicker">{dict.works.gallery}</h2>
              <div className="mt-6 grid gap-1.5 sm:grid-cols-2">
                {work.gallery.map((src, i) => (
                  <div key={src} className={`relative overflow-hidden bg-void-3 ${i % 3 === 0 ? "aspect-[16/10] sm:col-span-2" : "aspect-[4/3]"}`}>
                    <Image src={src} alt={`${t("title")} ${i + 1}`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className={`${story || work.gallery.length ? "mt-16" : ""} flex flex-col items-start gap-5 border border-gold/40 bg-gold/10 p-8 md:flex-row md:items-center md:justify-between md:p-10`}>
            <p className="text-xl font-extrabold md:text-2xl">{dict.works.cta}</p>
            <Link href={`/${lang}/contact`} className="btn btn-gold shrink-0">
              {dict.works.ctaButton} →
            </Link>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="border-t border-white/10 bg-void-2 py-20 md:py-28">
          <div className="container-x">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{dict.works.more}</h2>
            <div className="mt-10 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((w) => (
                <WorkCard key={w.id} work={w} locale={lang} dict={dict} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
