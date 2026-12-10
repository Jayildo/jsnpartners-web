import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { field, hasLocale, pick } from "@/lib/i18n";
import { getPublishedClients, getPublishedWorks, getSiteSettings } from "@/lib/data";
import type { Client, Locale } from "@/lib/types";
import { ContactSection } from "@/components/site/contact-section";
import { SectionHeading } from "@/components/site/section-heading";
import { WorkCard } from "@/components/site/work-card";

/**
 * Home tells the company story in the order the CEO pitches it:
 * what we can do → how we deliver it with partners → services → proof (works) → who we work with → contact.
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [settings, works, companies] = await Promise.all([getSiteSettings(), getPublishedWorks(), getPublishedClients()]);

  const featured = (works.some((w) => w.featured) ? works.filter((w) => w.featured) : works).slice(0, 3);
  const lead = featured[0];
  const heroImage = settings.hero.image_url || lead?.cover_url || null;
  const firstStat = settings.stats[0];
  const clients = companies.filter((c) => (c.kind ?? "client") === "client");
  const partners = companies.filter((c) => c.kind === "partner");
  const fields = dict.network.fields;

  return (
    <>
      {/* 1. Hero: who we are in one line */}
      <section className="pb-16 pt-28 md:pb-24 md:pt-36">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="eyebrow">{pick(settings.hero.eyebrow, lang)}</p>
            <h1 className="mt-6 text-[2.4rem] font-bold leading-[1.12] tracking-[-0.035em] whitespace-pre-line md:text-6xl lg:text-[4.1rem]">
              {pick(settings.hero.title, lang)}
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-pretty text-ink/65">{pick(settings.hero.subtitle, lang)}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href={`/${lang}#about`} className="btn btn-dark sm:px-8">
                {dict.hero.about} ↓
              </Link>
              <Link href={`/${lang}/works`} className="btn btn-outline sm:px-8">
                {dict.hero.secondary} →
              </Link>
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

      {/* 2. About: what we are capable of */}
      <section id="about" className="scroll-mt-20 border-t border-line bg-white py-24 md:py-32">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="kicker">{dict.about.kicker}</p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight whitespace-pre-line md:text-[2.75rem]">{dict.about.title}</h2>
              <p className="mt-6 text-lg leading-relaxed text-ink/65">{dict.about.intro}</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {dict.about.pillars.map((p, i) => (
                <li key={p.title} className="reveal rounded-3xl border border-line bg-paper p-7">
                  <span className="font-serif text-2xl text-gold-dark italic">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-xl font-bold tracking-tight">{p.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-ink/65">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <dl className="mt-16 grid grid-cols-2 border-t border-line md:grid-cols-4 md:divide-x md:divide-line">
            {settings.stats.map((s) => (
              <div key={s.value + s.label.ko} className="pt-8 md:px-8 md:first:pl-0">
                <dt className="sr-only">{pick(s.label, lang)}</dt>
                <dd>
                  <span className="block font-serif text-4xl text-ink md:text-5xl">{s.value}</span>
                  <span className="mt-1.5 block text-sm text-ink/55">{pick(s.label, lang)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 3. How we work: JS & PARTNERS at the center of a partner network */}
      <section id="network" className="scroll-mt-20 py-24 md:py-32">
        <div className="container-x">
          <div className="max-w-3xl">
            <p className="kicker">{dict.network.kicker}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight whitespace-pre-line md:text-[2.75rem]">{dict.network.title}</h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/65">{dict.network.intro}</p>
          </div>

          <div className="mt-14 rounded-[2rem] border border-dashed border-ink/20 p-3 md:p-5">
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {fields.slice(0, 4).map((f) => (
                <NetworkNode key={f} label={f} />
              ))}
              <li className="order-first col-span-2 flex flex-col items-center justify-center rounded-3xl bg-ink px-6 py-8 text-center text-white lg:order-none lg:col-span-1 lg:py-0">
                <Image src="/brand/logo.png" alt="JS & PARTNERS" width={135} height={35} className="h-8 w-auto" />
                <p className="mt-3 text-sm text-gold-light">{dict.network.hub}</p>
              </li>
              {fields.slice(4).map((f) => (
                <NetworkNode key={f} label={f} />
              ))}
            </ul>
          </div>

          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {dict.network.points.map((p, i) => (
              <li key={p.title} className="reveal border-t border-ink pt-6">
                <span className="text-sm font-semibold text-gold-dark">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/65">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Services */}
      <section id="services" className="scroll-mt-20 bg-white py-24 md:py-32">
        <div className="container-x">
          <SectionHeading kicker={dict.services.kicker} title={dict.services.title} intro={dict.services.intro} />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dict.services.items.map((item, i) => {
              const inCategory = works.filter((w) => w.category === item.key);
              const cover = inCategory.find((w) => w.cover_url)?.cover_url;
              return (
                <li key={item.key} className="reveal">
                  <Link
                    href={`/${lang}/services/${item.key}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper transition-colors hover:border-ink/40"
                  >
                    {cover && (
                      <div className="relative aspect-[16/9] overflow-hidden bg-paper-2">
                        <Image
                          src={cover}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-7 md:p-8">
                      <span className="font-serif text-2xl text-gold-dark italic">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="mt-4 text-xl font-bold tracking-tight">{item.title}</h3>
                      <p className="mt-3 flex-1 leading-relaxed text-ink/65">{item.body}</p>
                      <span className="mt-6 text-sm font-semibold text-ink/50 transition-colors group-hover:text-ink">
                        {dict.services.more}
                        {inCategory.length > 0 && ` · ${inCategory.length}${dict.services.count}`} →
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 5. Portfolio */}
      {featured.length > 0 && (
        <section className="py-24 md:py-32">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading kicker={dict.works.kicker} title={dict.works.title} />
              <Link href={`/${lang}/works`} className="btn btn-outline shrink-0 self-start md:self-auto">
                {dict.works.all} →
              </Link>
            </div>
            <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((w) => (
                <div key={w.id} className="reveal">
                  <WorkCard work={w} locale={lang} dict={dict} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Clients and partners */}
      {(clients.length > 0 || partners.length > 0) && (
        <section id="partners" className="scroll-mt-20 border-t border-line bg-white py-24 md:py-32">
          <div className="container-x">
            <SectionHeading kicker={dict.partners.kicker} title={dict.partners.title} />
            <div className={`mt-14 grid gap-12 lg:gap-16 ${clients.length > 0 && partners.length > 0 ? "lg:grid-cols-2" : ""}`}>
              {clients.length > 0 && (
                <CompanyList title={dict.partners.clients} companies={clients} locale={lang} wide={partners.length === 0} />
              )}
              {partners.length > 0 && (
                <CompanyList title={dict.partners.partners} companies={partners} locale={lang} showRole wide={clients.length === 0} />
              )}
            </div>
          </div>
        </section>
      )}

      {/* 7. Contact */}
      <ContactSection locale={lang} dict={dict} settings={settings} />
    </>
  );
}

function NetworkNode({ label }: { label: string }) {
  return (
    <li className="flex min-h-24 items-center gap-3 rounded-3xl border border-line bg-white px-5 py-5 lg:min-h-28 lg:px-7">
      <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden />
      <span className="font-semibold leading-snug">{label}</span>
    </li>
  );
}

function CompanyList({
  title,
  companies,
  locale,
  showRole,
  wide,
}: {
  title: string;
  companies: Client[];
  locale: Locale;
  showRole?: boolean;
  /** Spread the list over two columns when it has the section to itself. */
  wide?: boolean;
}) {
  return (
    <div>
      <h3 className="eyebrow">{title}</h3>
      <ul className={`mt-5 grid border-t border-line ${wide ? "sm:grid-cols-2 sm:gap-x-12" : ""}`}>
        {companies.map((c) => {
          const name = field(c, "name", locale);
          const role = showRole ? field(c, "role", locale) : "";
          return (
            <li key={c.id} className="flex min-h-16 items-center justify-between gap-6 border-b border-line py-4">
              {c.logo_url ? (
                <Image src={c.logo_url} alt={name} width={140} height={40} className="h-8 w-auto object-contain opacity-80 grayscale" />
              ) : (
                <span className="font-semibold">{name}</span>
              )}
              {role && <span className="text-right text-sm text-ink/55">{role}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
