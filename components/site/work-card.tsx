import Image from "next/image";
import Link from "next/link";
import { field } from "@/lib/i18n";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale, Work } from "@/lib/types";

export function WorkCard({ work, locale, dict, size = "md", priority }: { work: Work; locale: Locale; dict: Dictionary; size?: "md" | "lg"; priority?: boolean }) {
  const title = field(work, "title", locale);
  const date = field(work, "date_label", locale);
  const venue = field(work, "venue", locale);
  const participants = field(work, "participants", locale);

  return (
    <Link href={`/${locale}/works/${work.slug}`} className="group block">
      <div className={`relative overflow-hidden rounded-2xl bg-ink-3 ${size === "lg" ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[4/3]"}`}>
        {!work.cover_url && (
          // No real photo yet: a typographic cover instead of a stock image.
          <div className="absolute inset-0 flex items-end bg-ink p-6 pt-14">
            <p className="line-clamp-3 font-serif text-2xl leading-snug text-white/85 italic md:text-[1.7rem]">{title}</p>
          </div>
        )}
        {work.cover_url && (
          <Image
            src={work.cover_url}
            alt={title}
            fill
            priority={priority}
            sizes={size === "lg" ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          {dict.categories[work.category]}
        </span>
      </div>
      <div className="mt-5">
        <h3 className={`font-bold leading-snug tracking-tight transition-colors group-hover:text-gold-dark ${size === "lg" ? "text-2xl md:text-3xl" : "text-xl"}`}>
          {title}
        </h3>
        <p className="mt-2 text-sm text-current/60">{[date, venue, participants].filter(Boolean).join(" · ")}</p>
      </div>
    </Link>
  );
}
