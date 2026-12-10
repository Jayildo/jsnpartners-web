import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale, Work } from "@/lib/types";

/** Full-width service index. The photo is hidden until hover, then fills the row. */
export function ServiceRows({
  locale,
  items,
  works,
}: {
  locale: Locale;
  items: Dictionary["services"]["items"];
  works: Work[];
}) {
  return (
    <ul className="border-b border-white/15">
      {items.map((item, i) => {
        const cover = works.find((w) => w.category === item.key && w.cover_url)?.cover_url;
        const count = works.filter((w) => w.category === item.key).length;
        return (
          <li key={item.key}>
            <Link href={`/${locale}/services/${item.key}`} className="group relative block overflow-hidden border-t border-white/15">
              {cover && (
                <Image
                  src={cover}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-cover opacity-0 brightness-75 transition duration-700 ease-out-expo group-hover:scale-105 group-hover:opacity-100"
                />
              )}
              <div className="absolute inset-0 bg-black/55 opacity-0 transition duration-500 group-hover:opacity-100" />
              <div className="relative grid items-end gap-4 px-[clamp(1.25rem,4vw,3rem)] py-8 md:grid-cols-12 md:py-11">
                <span className="font-serif text-3xl text-gold italic md:col-span-1 md:text-4xl">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[clamp(2rem,4.5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em] md:col-span-6">{item.title}</h3>
                <p className="hidden max-w-md text-sm leading-relaxed text-white/70 transition group-hover:text-white md:col-span-5 md:block md:text-base">{item.body}</p>
                {count > 0 && <span className="sr-only">{count}</span>}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
