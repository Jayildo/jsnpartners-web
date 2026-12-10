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

  const photos = [...works.map((w) => w.cover_url), ...works.flatMap((w) => w.gallery.slice(0, 3))]
    .filter((src): src is string => Boolean(src))
    .slice(0, 6);
  const heroPhoto = photos[0];
  const rest = photos.slice(1);

  return (
    <>
      <section className="grid min-h-[100svh] bg-void lg:grid-cols-2">
        <div className="flex flex-col justify-end px-[clamp(1.25rem,4vw,3rem)] pt-32 pb-12 md:pt-40 md:pb-16">
          <Link href={`/${lang}/services`} className="text-sm font-bold tracking-[0.16em] text-gold uppercase">
            ← {dict.services.page.back}
          </Link>
          <p className="mt-8 font-serif text-[clamp(4rem,8vw,7rem)] leading-none text-gold italic">{String(index + 1).padStart(2, "0")}</p>
          <h1 className="mt-2 text-[clamp(2.6rem,5vw,4.75rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">{item.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{item.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
        <div className="relative min-h-[52vh] bg-void-3 lg:min-h-full">
          {heroPhoto && <Image src={heroPhoto} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-transparent lg:from-black/50" />
        </div>
      </section>

      <section className="grid lg:grid-cols-12">
        <div className="border-b border-white/15 px-[clamp(1.25rem,4vw,3rem)] py-12 lg:col-span-4 lg:border-r lg:border-b-0 lg:py-16">
          <h2 className="kicker">{dict.services.page.handles}</h2>
          <ol className="mt-6 border-t border-white/15">
            {item.handles.map((h, i) => (
              <li key={h} className="flex items-baseline gap-4 border-b border-white/15 py-4 text-lg font-bold">
                <span className="font-serif text-xl text-gold italic">{String(i + 1).padStart(2, "0")}</span>
                {h}
              </li>
            ))}
          </ol>
        </div>
        {rest.length > 0 && (
          <div className="space-y-3 px-3 py-3 lg:col-span-8">
            <h2 className="sr-only">{dict.services.page.photos}</h2>
            {rest.map((src, i) => (
              <div key={`${src}-${i}`} className={`relative overflow-hidden bg-void-3 ${i % 2 === 0 ? "ml-0 aspect-[16/10] lg:mr-[12%]" : "aspect-[16/9] lg:ml-[18%]"}`}>
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="works" className="scroll-mt-28 border-t border-white/15 bg-void-2 py-16 md:py-24">
        <div className="px-[clamp(1.25rem,4vw,3rem)]">
          <h2 className="text-[clamp(2rem,4vw,3.5rem)] font-extrabold tracking-tight">
            {dict.services.page.works} <span className="font-serif text-gold italic">{works.length}</span>
          </h2>
        </div>
        {works.length ? (
          <div className="mt-8 grid grid-cols-1 items-start gap-8 px-3 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((w, i) => (
              <div key={w.id}>
                <WorkCard work={w} locale={lang} dict={dict} tall={i % 3 === 0} />
                {field(w, "summary", lang) && <p className="mt-3 px-1 leading-relaxed text-white/70">{field(w, "summary", lang)}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-10 px-[clamp(1.25rem,4vw,3rem)] text-white/70">{dict.services.page.empty}</p>
        )}
      </section>

      <section className="bg-gold px-[clamp(1.25rem,4vw,3rem)] py-16 text-ink md:py-20">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <p className="max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)] leading-[1] font-extrabold tracking-[-0.04em]">{dict.services.page.cta}</p>
          <Link href={`/${lang}/contact?type=${index}#form`} className="btn btn-dark shrink-0">
            {dict.services.page.ctaButton} →
          </Link>
        </div>
      </section>

      <section className="py-12">
        <h2 className="kicker px-[clamp(1.25rem,4vw,3rem)]">{dict.services.page.others}</h2>
        <ul className="mt-4 border-b border-white/15">
          {items
            .filter((s) => s.key !== category)
            .map((s) => (
              <li key={s.key} className="border-t border-white/15">
                <Link href={`/${lang}/services/${s.key}`} className="flex items-baseline justify-between gap-6 px-[clamp(1.25rem,4vw,3rem)] py-5 hover:text-gold">
                  <span className="text-2xl font-extrabold tracking-tight md:text-3xl">{s.title}</span>
                  <span className="font-serif text-xl text-gold italic">{String(items.findIndex((x) => x.key === s.key) + 1).padStart(2, "0")}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}
