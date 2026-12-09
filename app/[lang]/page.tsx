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
  const lead = featured[0];
  const grid = featured.slice(0, 3);
  const heroImage = settings.hero.image_url || lead?.cover_url || null;
  const firstStat = settings.stats[0];
  const contactHref = (type?: number) => `/${lang}/contact${type === undefined ? "" : `?type=${type}`}#form`;
  const tel = `tel:${settings.contact.phone.replace(/[^0-9+]/g, "")}`;
  const otherIndex = dict.form.eventTypes.length - 1;

  return (
    <>
      {/* Hero: ask the one question that starts every project */}
      <section className="pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="eyebrow">{pick(settings.hero.eyebrow, lang)}</p>
            <h1 className="mt-6 text-[2.5rem] font-bold leading-[1.1] tracking-[-0.035em] whitespace-pre-line md:text-6xl lg:text-[4.4rem]">
              {pick(settings.hero.title, lang)}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/65">{pick(settings.hero.subtitle, lang)}</p>

            <div className="mt-10">
              <p className="text-sm font-semibold text-ink/55">{dict.hero.pick}</p>
              <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {dict.form.eventTypes.slice(0, otherIndex).map((label, i) => (
                  <li key={label}>
                    <Link href={contactHref(i)} className="pick h-full text-[0.95rem]">
                      <span>{label}</span>
                      <span className="pick-arrow" aria-hidden>
                        →
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={contactHref(otherIndex)} className="pick h-full border-dashed bg-transparent text-[0.95rem] text-ink/70">
                    <span>{dict.hero.unsure}</span>
                    <span className="pick-arrow" aria-hidden>
                      →
                    </span>
                  </Link>
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <a href={tel} className="font-semibold underline-offset-4 hover:underline">
                  {dict.hero.call} · {settings.contact.phone}
                </a>
                <Link href={`/${lang}/works`} className="text-ink/60 underline-offset-4 hover:text-ink hover:underline">
                  {dict.hero.secondary} →
                </Link>
              </div>
            </div>
          </div>

          {heroImage && (
            <div className="relative lg:col-span-5">
              <Link
                href={lead ? `/${lang}/works/${lead.slug}` : `/${lang}/works`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-[2rem] bg-paper-2 lg:aspect-[4/5]"
              >
                <Image
                  src={heroImage}
                  alt={lead ? field(lead, "title", lang) : ""}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent" />
                {lead && (
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
                    <p className="text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">{dict.hero.featured}</p>
                    <p className="mt-2 text-xl font-bold leading-snug md:text-2xl">{field(lead, "title", lang)}</p>
                    <p className="mt-1 text-sm text-white/70">
                      {[field(lead, "venue", lang), field(lead, "participants", lang)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                )}
              </Link>
              {firstStat && (
                <div className="absolute -left-4 top-6 hidden rounded-2xl border border-line bg-white px-5 py-4 shadow-[0_20px_50px_-25px_rgb(11_11_12/0.35)] md:block lg:-left-10">
                  <p className="font-serif text-4xl leading-none text-ink">{firstStat.value}</p>
                  <p className="mt-1.5 text-xs font-medium text-ink/55">{pick(firstStat.label, lang)}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Proof: numbers and hosts */}
      <section className="border-y border-line bg-white">
        <div className="container-x">
          <dl className="grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-line">
            {settings.stats.map((s) => (
              <div key={s.value + s.label.ko} className="py-7 md:px-8 md:py-10 md:first:pl-0">
                <dt className="sr-only">{pick(s.label, lang)}</dt>
                <dd>
                  <span className="block font-serif text-4xl text-ink md:text-5xl">{s.value}</span>
                  <span className="mt-1.5 block text-sm text-ink/55">{pick(s.label, lang)}</span>
                </dd>
              </div>
            ))}
          </dl>
          {clients.length > 0 && (
            <div className="flex flex-col gap-4 border-t border-line py-6 md:flex-row md:items-center md:gap-8">
              <p className="eyebrow shrink-0">{dict.hero.proof}</p>
              <ul className="flex flex-wrap items-center gap-2">
                {clients.map((c) => {
                  const name = field(c, "name", lang);
                  return (
                    <li key={c.id}>
                      {c.logo_url ? (
                        <Image src={c.logo_url} alt={name} width={140} height={40} className="h-8 w-auto object-contain opacity-70 grayscale" />
                      ) : (
                        <span className="inline-block rounded-full bg-paper-2 px-3.5 py-1.5 text-sm font-medium text-ink/75">{name}</span>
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
      {grid.length > 0 && (
        <section className="py-24 md:py-32">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading kicker={dict.works.kicker} title={dict.works.title} />
              <Link href={`/${lang}/works`} className="btn btn-outline shrink-0 self-start md:self-auto">
                {dict.works.all} →
              </Link>
            </div>
            <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {grid.map((w) => (
                <div key={w.id} className="reveal">
                  <WorkCard work={w} locale={lang} dict={dict} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services: every card is also a shortcut into the inquiry form */}
      <section id="services" className="scroll-mt-20 bg-white py-24 md:py-32">
        <div className="container-x">
          <SectionHeading kicker={dict.services.kicker} title={dict.services.title} intro={dict.services.intro} />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dict.services.items.map((item, i) => (
              <li key={item.title} className="reveal">
                <Link
                  href={contactHref(Math.min(i, otherIndex))}
                  className="group flex h-full flex-col rounded-3xl border border-line bg-paper p-7 transition-colors hover:border-ink md:p-8"
                >
                  <span className="font-serif text-2xl text-gold-dark italic">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-5 text-xl font-bold tracking-tight">{item.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-ink/65">{item.body}</p>
                  <span className="mt-6 text-sm font-semibold text-ink/50 transition-colors group-hover:text-ink">{dict.services.ask} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-20 py-24 md:py-32">
        <div className="container-x">
          <SectionHeading kicker={dict.process.kicker} title={dict.process.title} />
          <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {dict.process.steps.map((step, i) => (
              <li key={step.title} className="reveal rounded-3xl border border-line bg-white p-7">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                <p className="mt-2.5 leading-relaxed text-ink/60">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ContactSection locale={lang} dict={dict} settings={settings} />
    </>
  );
}
