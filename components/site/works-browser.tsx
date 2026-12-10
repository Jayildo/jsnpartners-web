"use client";

import { useMemo, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale, Work, WorkCategory } from "@/lib/types";
import { WorkCard } from "./work-card";

export function WorksBrowser({ works, locale, dict }: { works: Work[]; locale: Locale; dict: Dictionary }) {
  const [active, setActive] = useState<WorkCategory | "all">("all");
  const categories = useMemo(() => Array.from(new Set(works.map((w) => w.category))), [works]);
  const shown = active === "all" ? works : works.filter((w) => w.category === active);

  if (!works.length) return <p className="mt-16 text-white/70">{dict.works.empty}</p>;

  return (
    <>
      {categories.length > 1 && (
        <div className="sticky top-16 z-30 mt-8 border-b border-white/15 bg-void/90 backdrop-blur md:top-20" role="tablist" aria-label="Filter">
          <div className="flex gap-1 overflow-x-auto">
            {(["all", ...categories] as const).map((c) => {
              const on = active === c;
              const n = c === "all" ? works.length : works.filter((w) => w.category === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(c)}
                  className={`shrink-0 border-b-2 px-4 py-4 text-sm font-bold tracking-wide transition-colors ${
                    on ? "border-gold text-white" : "border-transparent text-white/45 hover:text-white"
                  }`}
                >
                  {c === "all" ? dict.works.filterAll : dict.categories[c]}
                  <span className="ml-2 font-serif text-gold italic">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="mt-6 grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((w, i) => (
          <WorkCard key={w.id} work={w} locale={locale} dict={dict} tall={i % 5 === 0 || i % 5 === 3} priority={i < 3} />
        ))}
      </div>
    </>
  );
}
