import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { field, hasLocale, pick } from "@/lib/i18n";
import { getPublishedClients, getPublishedWorks, getSiteSettings } from "@/lib/data";
import type { Client, Locale } from "@/lib/types";
import { ContactSection } from "@/components/site/contact-section";
import { HeroBackdrop } from "@/components/site/hero-backdrop";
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

  const featuredFirst = [...works.filter((w) => w.featured), ...works.filter((w) => !w.featured)];
  const portfolio = featuredFirst.slice(0, 6);
  const lead = featuredFirst.find((w) => w.cover_url) ?? featuredFirst[0];
  const slides: { src: string }[] = [];
  const pushSlide = (src: string | null | undefined) => {
    if (src && !slides.some((s) => s.src === src) && slides.length < 5) slides.push({ src });
  };
  pushSlide(settings.hero.image_url);
  for (const w of featuredFirst) pushSlide(w.cover_url);

  const clients = companies.filter((c) => (c.kind ?? "client") === "client");
  const partners = companies.filter((c) => c.kind === "partner");
  const fields = dict.network.fields;

  return (
    <>
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-void">
        <HeroBackdrop images={slides} />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(100deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.72)_46%,rgba(0,0,0,0.28)_100%)]" />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black via-black/25 to-black/70" />
        <div className="container-x relative z-10 w-full pb-28 pt-32 md:pb-24 md:pt-40">
          <p className="eyebrow">{pick(settings.hero.eyebrow, lang)}</p>
          <h1 className="mt-5 max-w-5xl whitespace-pre-line text-[clamp(2.6rem,6vw,5.35rem)] font-extrabold leading-[1.05] tracking-[-0.045em] text-white">
            {pick(settings.hero.title, lang)}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-white/75">{pick(settings.hero.subtitle, lang)}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${lang}#about`} className="btn btn-gold sm:px-8">
              {dict.hero.about} ↓
            </Link>
            <Link href={`/${lang}/works`} className="btn btn-outline sm:px-8">
              {dict.hero.secondary} →
            </Link>
          </div>
          {lead && (
            <Link href={`/${lang}/works/${lead.slug}`} className="mt-12 inline-flex max-w-xl flex-col gap-1 border-t border-white/20 pt-5">
              <span className="text-[0.68rem] font-bold tracking-[0.18em] text-gold uppercase">{dict.hero.featured}</span>
              <span className="text-base font-semibold text-white">{field(lead, "title", lang)}</span>
            </Link>
          )}
        </div>
      </section>

      <section id="about" className="scroll-mt-28 bg-void-2 py-24 md:py-32">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="kicker">{dict.about.kicker}</p>
              <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] whitespace-pre-line md:text-6xl">{dict.about.title}</h2>
              <p className="mt-6 text-lg leading-relaxed text-white/70">{dict.about.intro}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {dict.about.pillars.map((p, i) => (
                <li key={p.title} className="reveal border border-white/10 bg-void p-7">
                  <span className="font-serif text-3xl text-gold italic">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-xl font-extrabold tracking-tight">{p.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-white/70">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <dl className="mt-16 grid grid-cols-2 gap-px bg-white/10 md:grid-cols-4">
            {settings.stats.map((s) => (
              <div key={s.value + s.label.ko} className="bg-void-2 px-2 py-8 md:px-6">
                <dt className="sr-only">{pick(s.label, lang)}</dt>
                <dd>
                  <span className="block font-serif text-5xl text-gold italic md:text-6xl">{s.value}</span>
                  <span className="mt-2 block text-sm font-medium text-white/70">{pick(s.label, lang)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="network" className="relative scroll-mt-28 overflow-hidden bg-void py-24 md:py-32">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[28rem] overflow-hidden lg:block">
        <svg className="absolute -right-8 top-4 h-[400px] w-[400px] text-gold" viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="96" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />
          <circle cx="100" cy="100" r="62" stroke="currentColor" strokeWidth="0.6" opacity="0.7" />
          <path d="M100 8 L113 87 L192 100 L113 113 L100 192 L87 113 L8 100 L87 87 Z" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="100" cy="100" r="5" fill="currentColor" />
        </svg>
        </div>
        <div className="container-x relative">
          <div className="max-w-3xl">
            <p className="kicker">{dict.network.kicker}</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] whitespace-pre-line md:text-6xl">{dict.network.title}</h2>
            <p className="mt-6 text-lg leading-relaxed text-white/70">{dict.network.intro}</p>
          </div>

          <div className="mt-14 border border-white/15 p-3 md:p-4">
            <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
              {fields.slice(0, 4).map((f) => (
                <NetworkNode key={f} label={f} />
              ))}
              <li className="order-first col-span-2 flex flex-col items-center justify-center border border-gold bg-void px-6 py-10 text-center shadow-[0_0_36px_-10px_rgba(255,176,0,0.75)] lg:order-none lg:col-span-1">
                <Image src="/brand/logo-vivid.png" alt="JS & PARTNERS" width={135} height={35} className="h-8 w-auto" />
                <p className="mt-3 text-sm font-semibold text-gold">{dict.network.hub}</p>
              </li>
              {fields.slice(4).map((f) => (
                <NetworkNode key={f} label={f} />
              ))}
            </ul>
          </div>

          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {dict.network.points.map((p, i) => (
              <li key={p.title} className="reveal border-t-2 border-gold pt-6">
                <span className="font-serif text-2xl text-gold italic">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-extrabold">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-white/70">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="services" className="scroll-mt-28 bg-void-2 py-24 md:py-32">
        <div className="container-x">
          <SectionHeading kicker={dict.services.kicker} title={dict.services.title} intro={dict.services.intro} />
          <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dict.services.items.map((item, i) => {
              const inCategory = works.filter((w) => w.category === item.key);
              const cover = inCategory.find((w) => w.cover_url)?.cover_url;
              return (
                <li key={item.key} className="reveal">
                  <Link href={`/${lang}/services/${item.key}`} className="group flex h-full flex-col border border-white/10 bg-void transition-colors hover:border-gold">
                    {cover && (
                      <div className="relative aspect-[16/9] overflow-hidden">
                        <Image
                          src={cover}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover brightness-[0.6] saturate-75 transition-[transform,filter] duration-700 ease-out-expo group-hover:scale-[1.05] group-hover:brightness-100 group-hover:saturate-100"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6 md:p-7">
                      <span className="font-serif text-3xl text-gold italic">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="mt-3 text-2xl font-extrabold tracking-tight">{item.title}</h3>
                      <p className="mt-3 flex-1 leading-relaxed text-white/70">{item.body}</p>
                      <span className="mt-6 text-sm font-bold text-gold">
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

      {portfolio.length > 0 && (
        <section className="bg-void py-24 md:py-32">
          <div className="container-x flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading kicker={dict.works.kicker} title={dict.works.title} />
            <Link href={`/${lang}/works`} className="btn btn-outline shrink-0 self-start md:self-auto">
              {dict.works.all} →
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-1.5 px-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((w) => (
              <div key={w.id} className="reveal">
                <WorkCard work={w} locale={lang} dict={dict} />
              </div>
            ))}
          </div>
        </section>
      )}

      {(clients.length > 0 || partners.length > 0) && (
        <section id="partners" className="scroll-mt-28 bg-void-2 py-24 md:py-32">
          <div className="container-x">
            <SectionHeading kicker={dict.partners.kicker} title={dict.partners.title} />
          </div>
          <NameMarquee companies={[...clients, ...partners]} locale={lang} />
          <div className="container-x">
            <div className={`mt-14 grid gap-12 lg:gap-16 ${clients.length > 0 && partners.length > 0 ? "lg:grid-cols-2" : ""}`}>
              {clients.length > 0 && <CompanyList title={dict.partners.clients} companies={clients} locale={lang} wide={partners.length === 0} />}
              {partners.length > 0 && (
                <CompanyList title={dict.partners.partners} companies={partners} locale={lang} showRole wide={clients.length === 0} />
              )}
            </div>
          </div>
        </section>
      )}

      <ContactSection locale={lang} dict={dict} settings={settings} />
    </>
  );
}

function NetworkNode({ label }: { label: string }) {
  return (
    <li className="flex min-h-24 items-center gap-3 border border-white/10 bg-white/[0.03] px-5 py-5 lg:min-h-28 lg:px-6">
      <span className="h-1.5 w-1.5 shrink-0 bg-gold" aria-hidden />
      <span className="font-semibold leading-snug">{label}</span>
    </li>
  );
}

function NameMarquee({ companies, locale }: { companies: Client[]; locale: Locale }) {
  if (!companies.length) return null;
  const loop = companies.length < 8 ? Array.from({ length: Math.ceil(8 / companies.length) }, () => companies).flat() : companies;
  const row = (suffix: string) =>
    loop.map((c, i) => {
      const name = field(c, "name", locale);
      return (
        <span key={`${suffix}-${c.id}-${i}`} className="flex shrink-0 items-center gap-10 pr-10">
          {c.logo_url ? (
            <Image src={c.logo_url} alt="" width={140} height={40} className="h-8 w-auto object-contain brightness-0 invert" />
          ) : (
            <span className="text-lg font-bold tracking-tight whitespace-nowrap text-white md:text-2xl">{name}</span>
          )}
          <span className="text-gold" aria-hidden>
            ✦
          </span>
        </span>
      );
    });

  return (
    <div className="marquee mt-12 border-y border-white/10 py-6">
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
      <ul className={`mt-5 grid border-t border-white/10 ${wide ? "sm:grid-cols-2 sm:gap-x-12" : ""}`}>
        {companies.map((c) => {
          const name = field(c, "name", locale);
          const role = showRole ? field(c, "role", locale) : "";
          return (
            <li key={c.id} className="flex min-h-16 items-center justify-between gap-6 border-b border-white/10 py-4">
              {c.logo_url ? (
                <Image src={c.logo_url} alt={name} width={140} height={40} className="h-8 w-auto object-contain brightness-0 invert" />
              ) : (
                <span className="font-semibold">{name}</span>
              )}
              {role && <span className="text-right text-sm text-white/65">{role}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
