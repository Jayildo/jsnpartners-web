import Image from "next/image";
import Link from "next/link";
import { field } from "@/lib/i18n";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale, Work } from "@/lib/types";

export function WorkCard({ work, locale, dict, size = "md", priority }: { work: Work; locale: Locale; dict: Dictionary; size?: "md" | "lg"; priority?: boolean }) {
  const title = field(work, "title", locale);
  const host = field(work, "host", locale);
  const date = field(work, "date_label", locale);
  const venue = field(work, "venue", locale);
  const line = [host, date || venue].filter(Boolean).join(" · ");

  return (
    <Link href={`/${locale}/works/${work.slug}`} data-work-card className="group relative block overflow-hidden bg-void-3">
      <div className={`relative ${size === "lg" ? "aspect-[16/9]" : "aspect-video"}`}>
        {work.cover_url ? (
          <Image
            src={work.cover_url}
            alt=""
            fill
            priority={priority}
            sizes={size === "lg" ? "(min-width: 1024px) 33vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover brightness-[0.55] saturate-[0.8] transition-[transform,filter] duration-700 ease-out-expo group-hover:scale-[1.06] group-hover:brightness-100 group-hover:saturate-100"
          />
        ) : (
          <div className="absolute inset-0 bg-void-3">
            <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full bg-gold/25 blur-3xl" aria-hidden />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/15 transition-opacity duration-500 group-hover:opacity-75" />
        <span className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 z-10 p-4 md:p-5">
          <p className="text-[0.68rem] font-bold tracking-[0.18em] text-gold uppercase">{dict.categories[work.category]}</p>
          <h3 className={`mt-1.5 text-white ${work.cover_url ? "text-lg font-extrabold leading-snug tracking-tight md:text-xl" : "font-serif text-2xl leading-snug italic"}`}>
            {title}
          </h3>
          {line && <p className="mt-1 line-clamp-1 text-sm text-white/75">{line}</p>}
        </div>
      </div>
    </Link>
  );
}
