import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { field, hasLocale, pick } from "@/lib/i18n";
import { getPublishedClients, getPublishedWorks, getSiteSettings } from "@/lib/data";
import { ContactSection } from "@/components/site/contact-section";
import { SectionHeading } from "@/components/site/section-heading";
import { WorkCard } from "@/components/site/work-card";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [settings, works, clients] = await Promise.all([getSiteSettings(), getPublishedWorks(), getPublishedClients()]);

  const featured = (works.some((w) => w.featured) ? works.filter((w) => w.featured) : works).slice(0, 4);
  const [lead, ...rest] = featured;

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-white">
        {settings.hero.image_url && (
          <Image src={settings.hero.image_url} alt="" fill priority sizes="100vw" className="object-cover opacity-70" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/30" />
        <div className="container-x relative pb-20 pt-32 md:pb-28">
          <p className="text-sm font-medium tracking-[0.16em] text-gold-light uppercase">{pick(settings.hero.eyebrow, lang)}</p>
          <h1 className="mt-6 max-w-5xl text-[2.6rem] font-bold leading-[1.12] tracking-[-0.03em] whitespace-pre-line md:text-7xl lg:text-[5.5rem]">
            {pick(settings.hero.title, lang)}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">{pick(settings.hero.subtitle, lang)}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${lang}/contact`} className="btn btn-gold text-base sm:px-8">
              {dict.hero.primary} →
            </Link>
            <Link href={`/${lang}/works`} className="btn btn-ghost text-base sm:px-8">
              {dict.hero.secondary}
            </Link>
          </div>
        </div>
      </section>

      {/* Proof: stats + hosts */}
      <section className="border-b border-white/10 bg-ink text-white">
        <div className="container-x">
          <dl className="grid grid-cols-2 border-white/10 md:grid-cols-4 md:divide-x md:divide-white/10">
            {settings.stats.map((s) => (
              <div key={s.value + s.label.ko} className="py-8 md:px-8 md:py-12 md:first:pl-0">
                <dt className="sr-only">{pick(s.label, lang)}</dt>
                <dd>
                  <span className="block font-serif text-5xl text-gold md:text-6xl">{s.value}</span>
                  <span className="mt-2 block text-sm text-white/60">{pick(s.label, lang)}</span>
                </dd>
              </div>
            ))}
          </dl>
          {clients.length > 0 && (
            <div className="flex flex-col gap-5 border-t border-white/10 py-8 md:flex-row md:items-center md:gap-10">
              <p className="shrink-0 text-xs font-semibold tracking-[0.16em] text-white/40 uppercase">{dict.hero.proof}</p>
              <ul className="flex flex-wrap items-center gap-x-10 gap-y-4">
                {clients.map((c) => {
                  const name = field(c, "name", lang);
                  return (
                    <li key={c.id} className="text-[0.95rem] font-semibold text-white/75">
                      {c.logo_url ? (
                        <Image src={c.logo_url} alt={name} width={140} height={40} className="h-8 w-auto object-contain opacity-80 brightness-0 invert" />
                      ) : (
                        name
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Selected works */}
      {lead && (
        <section className="bg-ink py-24 text-white md:py-32">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading kicker={dict.works.kicker} title={dict.works.title} dark />
              <Link href={`/${lang}/works`} className="btn btn-ghost shrink-0 self-start md:self-auto">
                {dict.works.all} →
              </Link>
            </div>
            <div className="mt-14 grid gap-x-8 gap-y-14 lg:grid-cols-12">
              <div className="reveal lg:col-span-7">
                <WorkCard work={lead} locale={lang} dict={dict} size="lg" />
              </div>
              <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                {rest.slice(0, 2).map((w) => (
                  <div key={w.id} className="reveal">
                    <WorkCard work={w} locale={lang} dict={dict} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Services */}
      <section id="services" className="scroll-mt-20 py-24 md:py-32">
        <div className="container-x">
          <SectionHeading kicker={dict.services.kicker} title={dict.services.title} intro={dict.services.intro} />
          <ul className="mt-16 grid border-t border-ink/12 sm:grid-cols-2 lg:grid-cols-3">
            {dict.services.items.map((item, i) => (
              <li key={item.title} className="reveal border-b border-ink/12 py-10 sm:odd:pr-10 lg:px-8 lg:[&:nth-child(3n+1)]:pl-0">
                <span className="font-serif text-2xl text-gold-dark italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-ink/65">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-20 bg-ink-2 py-24 text-white md:py-32">
        <div className="container-x">
          <SectionHeading kicker={dict.process.kicker} title={dict.process.title} dark />
          <ol className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {dict.process.steps.map((step, i) => (
              <li key={step.title} className="reveal relative border-t border-gold/40 pt-8">
                <span className="absolute -top-[5px] left-0 h-2.5 w-2.5 rounded-full bg-gold" aria-hidden />
                <span className="text-sm font-semibold text-gold">STEP {i + 1}</span>
                <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-white/60">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ContactSection locale={lang} dict={dict} settings={settings} />
    </>
  );
}
