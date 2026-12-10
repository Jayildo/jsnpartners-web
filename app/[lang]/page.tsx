import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { field, hasLocale, pick } from "@/lib/i18n";
import { getPublishedClients, getPublishedWorks, getSiteSettings } from "@/lib/data";
import type { Client, Locale } from "@/lib/types";
import { ContactSection } from "@/components/site/contact-section";
import { CountUp } from "@/components/site/count-up";
import { HeroBackdrop } from "@/components/site/hero-backdrop";
import { ServiceRows } from "@/components/site/service-rows";
import { WorkCard } from "@/components/site/work-card";

/**
 * Home tells the company story in the order the CEO pitches it:
 * what we can do → how we deliver it with partners → services → proof (works) → who we work with → contact.
 * Process sits with the partner story because that copy already describes the steps.
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [settings, works, companies] = await Promise.all([getSiteSettings(), getPublishedWorks(), getPublishedClients()]);

  const featuredFirst = [...works.filter((w) => w.featured), ...works.filter((w) => !w.featured)];
  const portfolio = featuredFirst.slice(0, 7);
  const slides: { src: string }[] = [];
  const pushSlide = (src: string | null | undefined) => {
    if (src && !slides.some((s) => s.src === src) && slides.length < 5) slides.push({ src });
  };
  pushSlide(settings.hero.image_url);
  for (const w of featuredFirst) pushSlide(w.cover_url);

  const clients = companies.filter((c) => (c.kind ?? "client") === "client");
  const partners = companies.filter((c) => c.kind === "partner");

  return (
    <>
      <section className="relative min-h-[100svh] overflow-hidden bg-void">
        <HeroBackdrop images={slides} />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.55)_42%,rgba(0,0,0,0.15)_100%)]" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black from-[12%] via-black/80 via-[42%] to-black/40" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-black/45 lg:hidden" />
        <div className="relative z-10 flex min-h-[100svh] flex-col justify-end px-[clamp(1.25rem,4vw,3rem)] pt-28 pb-36 lg:pb-24">
          <p className="rise kicker">{pick(settings.hero.eyebrow, lang)}</p>
          <h1 className="rise rise-2 mt-5 max-w-[14ch] text-[clamp(3rem,8vw,7.6rem)] leading-[0.96] font-extrabold tracking-[-0.05em] whitespace-pre-line text-white">
            {pick(settings.hero.title, lang)}
          </h1>
          <p className="rise rise-3 mt-6 max-w-md text-base leading-relaxed text-white/75 md:text-lg">{pick(settings.hero.subtitle, lang)}</p>
          <div className="rise rise-4 mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${lang}/contact`} className="btn btn-gold sm:px-8">
              {dict.hero.primary}
            </Link>
            <Link href={`/${lang}/works`} className="btn btn-outline sm:px-8">
              {dict.hero.secondary}
            </Link>
          </div>
        </div>
        <a href={`/${lang}#about`} className="absolute bottom-8 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] font-bold tracking-[0.28em] text-white/70 uppercase lg:flex">
          {dict.hero.scroll}
          <span className="scroll-cue block h-10 w-px bg-gold" aria-hidden />
        </a>
      </section>

      <section aria-label={dict.about.kicker} className="border-y border-gold/50">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {settings.stats.map((s, i) => (
            <div key={s.value + s.label.ko} className={`px-6 py-10 md:px-10 md:py-14 ${i > 0 ? "lg:border-l lg:border-white/15" : ""} ${i % 2 === 1 ? "border-l border-white/15" : ""}`}>
              <dt className="text-sm text-white/65">{pick(s.label, lang)}</dt>
              <dd className="mt-3 font-serif text-[clamp(3.2rem,6vw,5.5rem)] leading-none text-gold italic">
                <CountUp value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="about" className="scroll-mt-24 px-[clamp(1.25rem,4vw,3rem)] py-20 md:py-28">
        <p className="kicker">{dict.about.kicker}</p>
        <div className="mt-6 grid items-end gap-8 lg:grid-cols-12">
          <h2 className="text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em] whitespace-pre-line lg:col-span-8">
            {dict.about.title}
          </h2>
          <p className="text-lg leading-relaxed text-white/70 lg:col-span-4">{dict.about.intro}</p>
        </div>
        <ol className="mt-16 border-t border-white/15">
          {dict.about.pillars.map((p, i) => (
            <li key={p.title} className="reveal grid items-baseline gap-3 border-b border-white/15 py-8 md:grid-cols-12 md:gap-6 md:py-10">
              <span className="font-serif text-5xl text-gold italic md:col-span-2">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-2xl font-extrabold tracking-tight md:col-span-4 md:text-3xl">{p.title}</h3>
              <p className="leading-relaxed text-white/70 md:col-span-6">{p.body}</p>
            </li>
          ))}
        </ol>
        <Link href={`/${lang}/about`} className="mt-8 inline-flex text-sm font-bold tracking-[0.16em] text-gold uppercase">
          {dict.nav.about} →
        </Link>
      </section>

      <section id="network" className="scroll-mt-24 bg-void-2 py-20 md:py-28">
        <div className="grid gap-12 px-[clamp(1.25rem,4vw,3rem)] lg:grid-cols-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <p className="kicker">{dict.network.kicker}</p>
            <h2 className="mt-4 text-[clamp(2.2rem,4.5vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.04em] whitespace-pre-line">{dict.network.title}</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70">{dict.network.intro}</p>
          </div>
          <ul className="lg:col-span-7">
            {dict.network.fields.slice(0, 4).map((label, i) => (
              <FieldRow key={label} n={i + 1} label={label} />
            ))}
            <li className="flex flex-wrap items-center justify-between gap-4 bg-gold px-5 py-7 text-ink">
              <Image src="/brand/logo-dark.png" alt="JS & PARTNERS" width={135} height={35} className="h-8 w-auto" />
              <p className="text-sm font-bold">{dict.network.hub}</p>
            </li>
            {dict.network.fields.slice(4).map((label, i) => (
              <FieldRow key={label} n={i + 5} label={label} />
            ))}
          </ul>
        </div>
        <ol className="mt-16 grid border-t border-white/15 md:grid-cols-3">
          {dict.network.points.map((p, i) => (
            <li key={p.title} className="reveal border-b border-white/15 px-[clamp(1.25rem,4vw,3rem)] py-8 md:border-b-0 md:border-r md:border-white/15 md:last:border-r-0">
              <span className="font-serif text-4xl text-gold italic">0{i + 1}</span>
              <h3 className="mt-4 text-xl font-extrabold">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-white/70">{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="process" className="scroll-mt-24 border-t border-white/15">
        <div className="flex items-end justify-between px-[clamp(1.25rem,4vw,3rem)] py-8">
          <div>
            <p className="kicker">{dict.process.kicker}</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">{dict.process.title}</h2>
          </div>
        </div>
        <ol className="flex snap-x snap-mandatory overflow-x-auto border-t border-white/15 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {dict.process.steps.map((step, i) => (
            <li key={step.title} className="flex min-h-[62vh] w-[82vw] shrink-0 snap-start flex-col justify-between border-r border-white/15 px-6 py-8 sm:w-[55vw] lg:w-auto lg:px-8">
              <span className="font-serif text-[clamp(4rem,8vw,6.5rem)] leading-none text-gold italic">0{i + 1}</span>
              <div>
                <h3 className="text-2xl font-extrabold">{step.title}</h3>
                <p className="mt-4 max-w-xs leading-relaxed text-white/70">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="services" className="scroll-mt-24 py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-6 px-[clamp(1.25rem,4vw,3rem)]">
          <div>
            <p className="kicker">{dict.services.kicker}</p>
            <h2 className="mt-3 max-w-3xl text-[clamp(2.2rem,5vw,4.5rem)] leading-[1] font-extrabold tracking-[-0.04em]">{dict.services.title}</h2>
          </div>
          <Link href={`/${lang}/services`} className="hidden shrink-0 text-sm font-bold tracking-[0.16em] text-gold uppercase sm:inline">
            {dict.nav.services} →
          </Link>
        </div>
        <p className="mb-8 max-w-xl px-[clamp(1.25rem,4vw,3rem)] text-lg text-white/70">{dict.services.intro}</p>
        <ServiceRows locale={lang} items={dict.services.items} works={works} />
      </section>

      {portfolio.length > 0 && (
        <section className="py-8 pb-20 md:pb-28">
          <div className="mb-8 flex items-end justify-between gap-6 px-[clamp(1.25rem,4vw,3rem)]">
            <div>
              <p className="kicker">{dict.works.kicker}</p>
              <h2 className="mt-3 text-[clamp(2.2rem,5vw,4.5rem)] leading-[1] font-extrabold tracking-[-0.04em]">{dict.works.title}</h2>
            </div>
            <Link href={`/${lang}/works`} className="shrink-0 text-sm font-bold tracking-[0.16em] text-gold uppercase">
              {dict.works.all} →
            </Link>
          </div>
          <div className="grid grid-cols-1 items-start gap-3 px-3 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((w, i) => (
              <div key={w.id} className="reveal">
                <WorkCard work={w} locale={lang} dict={dict} tall={i % 4 === 0 || i % 4 === 3} priority={i < 2} />
              </div>
            ))}
          </div>
        </section>
      )}

      {(clients.length > 0 || partners.length > 0) && (
        <section id="partners" className="scroll-mt-24 border-t border-white/15 py-16 md:py-24">
          <div className="px-[clamp(1.25rem,4vw,3rem)]">
            <p className="kicker">{dict.partners.kicker}</p>
            <h2 className="mt-3 text-[clamp(2.2rem,5vw,4.5rem)] leading-[1] font-extrabold tracking-[-0.04em]">{dict.partners.title}</h2>
          </div>
          <NameMarquee companies={[...clients, ...partners]} locale={lang} />
          <div className={`mt-12 grid gap-12 px-[clamp(1.25rem,4vw,3rem)] ${clients.length && partners.length ? "lg:grid-cols-2" : ""}`}>
            {clients.length > 0 && <CompanyIndex title={dict.partners.clients} companies={clients} locale={lang} />}
            {partners.length > 0 && <CompanyIndex title={dict.partners.partners} companies={partners} locale={lang} showRole />}
          </div>
        </section>
      )}

      <section className="bg-gold px-[clamp(1.25rem,4vw,3rem)] py-16 text-ink md:py-24">
        <p className="text-xs font-bold tracking-[0.22em] uppercase">{dict.contact.kicker}</p>
        <div className="mt-4 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <h2 className="max-w-3xl text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">{dict.contact.title}</h2>
          <Link href={`/${lang}/contact#form`} className="btn btn-dark shrink-0">
            {dict.hero.primary} →
          </Link>
        </div>
        <p className="mt-6 max-w-xl text-lg">{dict.contact.intro}</p>
      </section>

      <ContactSection locale={lang} dict={dict} settings={settings} />
    </>
  );
}

function FieldRow({ n, label }: { n: number; label: string }) {
  return (
    <li className="flex items-baseline gap-6 border-b border-white/15 py-5">
      <span className="w-8 font-serif text-xl text-gold italic">{String(n).padStart(2, "0")}</span>
      <span className="text-2xl font-extrabold tracking-tight md:text-3xl">{label}</span>
    </li>
  );
}

function NameMarquee({ companies, locale }: { companies: Client[]; locale: Locale }) {
  if (!companies.length) return null;
  const loop = companies.length < 8 ? Array.from({ length: Math.ceil(8 / companies.length) }, () => companies).flat() : companies;
  const row = (suffix: string) =>
    loop.map((c, i) => (
      <span key={`${suffix}-${c.id}-${i}`} className="flex shrink-0 items-center gap-8 pr-8">
        <span className="text-[clamp(1.6rem,4vw,3.4rem)] font-extrabold tracking-tight whitespace-nowrap text-white">{field(c, "name", locale)}</span>
        <span className="font-serif text-3xl text-gold italic" aria-hidden>
          ✦
        </span>
      </span>
    ));
  return (
    <div className="marquee mt-10 border-y border-white/15 py-6">
      <ul className="sr-only">
        {companies.map((c) => (
          <li key={c.id}>{field(c, "name", locale)}</li>
        ))}
      </ul>
      <div className="marquee-track" aria-hidden>
        <div className="flex items-center">{row("a")}</div>
        <div className="marquee-clone flex items-center">{row("b")}</div>
      </div>
    </div>
  );
}

function CompanyIndex({ title, companies, locale, showRole }: { title: string; companies: Client[]; locale: Locale; showRole?: boolean }) {
  return (
    <div>
      <h3 className="kicker">{title}</h3>
      <ul className="mt-4">
        {companies.map((c) => (
          <li key={c.id} className="flex items-baseline justify-between gap-6 border-b border-white/10 py-4">
            <span className="text-lg font-bold">{field(c, "name", locale)}</span>
            {showRole && field(c, "role", locale) && <span className="text-sm text-white/60">{field(c, "role", locale)}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
