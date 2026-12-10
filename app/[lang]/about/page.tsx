import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountUp } from "@/components/site/count-up";
import { getDictionary } from "@/lib/dictionary";
import { getSiteSettings } from "@/lib/data";
import { hasLocale, pick } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.nav.about,
    description: dict.about.intro,
    alternates: { canonical: `/${lang}/about`, languages: { ko: "/ko/about", en: "/en/about" } },
  };
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const settings = await getSiteSettings();

  return (
    <>
      <section className="px-[clamp(1.25rem,4vw,3rem)] pt-32 pb-16 md:pt-44 md:pb-24">
        <p className="kicker">{dict.about.kicker}</p>
        <h1 className="mt-5 max-w-5xl text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.96] font-extrabold tracking-[-0.05em] whitespace-pre-line">
          {dict.about.title}
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/75">{dict.about.intro}</p>
      </section>

      <section aria-label={dict.about.kicker} className="border-y border-gold/50">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {settings.stats.map((s, i) => (
            <div key={s.value + s.label.ko} className={`px-6 py-10 md:px-10 ${i % 2 === 1 ? "border-l border-white/15" : ""} ${i > 0 ? "lg:border-l lg:border-white/15" : ""}`}>
              <dt className="text-sm text-white/65">{pick(s.label, lang)}</dt>
              <dd className="mt-3 font-serif text-[clamp(3rem,6vw,5rem)] leading-none text-gold italic">
                <CountUp value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="px-[clamp(1.25rem,4vw,3rem)] py-16 md:py-24">
        <ol className="border-t border-white/15">
          {dict.about.pillars.map((p, i) => (
            <li key={p.title} className="grid items-baseline gap-3 border-b border-white/15 py-8 md:grid-cols-12 md:gap-6 md:py-10">
              <span className="font-serif text-5xl text-gold italic md:col-span-2">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-2xl font-extrabold tracking-tight md:col-span-4 md:text-3xl">{p.title}</h2>
              <p className="leading-relaxed text-white/70 md:col-span-6">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="network" className="scroll-mt-24 bg-void-2 px-[clamp(1.25rem,4vw,3rem)] py-16 md:py-24">
        <p className="kicker">{dict.network.kicker}</p>
        <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02] font-extrabold tracking-[-0.04em] whitespace-pre-line">
          {dict.network.title}
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{dict.network.intro}</p>
        <ul className="mt-12 border-t border-white/15">
          {dict.network.fields.map((label, i) => (
            <li key={label} className="flex items-baseline gap-6 border-b border-white/15 py-5">
              <span className="w-8 font-serif text-xl text-gold italic">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-xl font-extrabold md:text-2xl">{label}</span>
            </li>
          ))}
          <li className="bg-gold px-5 py-6 text-lg font-extrabold text-ink">{dict.network.hub}</li>
        </ul>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {dict.network.points.map((p, i) => (
            <li key={p.title}>
              <span className="font-serif text-4xl text-gold italic">0{i + 1}</span>
              <h3 className="mt-3 text-xl font-extrabold">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-white/70">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="process" className="scroll-mt-24 border-t border-white/15">
        <div className="px-[clamp(1.25rem,4vw,3rem)] py-10">
          <p className="kicker">{dict.process.kicker}</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">{dict.process.title}</h2>
        </div>
        <ol className="flex snap-x snap-mandatory overflow-x-auto border-t border-white/15 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {dict.process.steps.map((step, i) => (
            <li key={step.title} className="flex min-h-[52vh] w-[82vw] shrink-0 snap-start flex-col justify-between border-r border-white/15 px-6 py-8 sm:w-[55vw] lg:w-auto lg:px-8">
              <span className="font-serif text-[clamp(3.5rem,7vw,5.5rem)] leading-none text-gold italic">0{i + 1}</span>
              <div>
                <h3 className="text-2xl font-extrabold">{step.title}</h3>
                <p className="mt-4 max-w-xs leading-relaxed text-white/70">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-gold px-[clamp(1.25rem,4vw,3rem)] py-16 text-ink md:py-20">
        <h2 className="max-w-3xl text-[clamp(2.2rem,5vw,4.5rem)] leading-[0.98] font-extrabold tracking-[-0.04em]">{dict.contact.title}</h2>
        <Link href={`/${lang}/contact`} className="btn btn-dark mt-8">
          {dict.hero.primary} →
        </Link>
      </section>
    </>
  );
}
