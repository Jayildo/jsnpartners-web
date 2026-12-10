import Image from "next/image";
import Link from "next/link";
import { field } from "@/lib/i18n";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale, Work } from "@/lib/types";

export function WorkCard({
  work,
  locale,
  dict,
  tall,
  priority,
}: {
  work: Work;
  locale: Locale;
  dict: Dictionary;
  /** Taller portrait tile, used to break a uniform grid. */
  tall?: boolean;
  priority?: boolean;
}) {
  const title = field(work, "title", locale);
  const host = field(work, "host", locale);
  const date = field(work, "date_label", locale);

  return (
    <Link href={`/${locale}/works/${work.slug}`} data-work-card className="group relative block overflow-hidden bg-void-3">
      <div className={`relative ${tall ? "aspect-[3/4]" : "aspect-[4/5]"}`}>
        {work.cover_url ? (
          <Image
            src={work.cover_url}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover brightness-[0.72] transition duration-700 ease-out-expo group-hover:scale-110 group-hover:brightness-100"
          />
        ) : (
          <div className="absolute inset-0 bg-void-2">
            <div className="absolute inset-x-6 top-8 h-px bg-gold" aria-hidden />
            <p className="absolute inset-x-6 bottom-24 font-serif text-3xl leading-snug text-white/90 italic">{title}</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 transition duration-500 group-hover:opacity-90" />
        <span className="pointer-events-none absolute inset-3 border border-gold opacity-0 transition duration-500 group-hover:opacity-100" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
          <p className="text-[0.68rem] font-bold tracking-[0.2em] text-gold uppercase">{dict.categories[work.category]}</p>
          <h3 className={`mt-2 text-white transition duration-500 ${work.cover_url ? "text-xl font-extrabold leading-tight tracking-tight group-hover:text-2xl" : "font-serif text-2xl italic"}`}>
            {work.cover_url ? title : host || date}
          </h3>
          {work.cover_url && (host || date) && (
            <p className="mt-2 max-h-0 overflow-hidden text-sm text-white/80 opacity-0 transition-all duration-500 group-hover:max-h-16 group-hover:opacity-100">
              {[host, date].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
