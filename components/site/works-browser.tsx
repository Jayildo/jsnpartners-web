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
        <div className="mt-10 flex flex-wrap gap-2" role="toolbar" aria-label="Filter">
          {(["all", ...categories] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={active === c}
              onClick={() => setActive(c)}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                active === c ? "border-gold bg-gold text-ink" : "border-white/25 text-white/80 hover:border-gold hover:text-gold"
              }`}
            >
              {c === "all" ? dict.works.filterAll : dict.categories[c]}
              <span className="ml-1.5 text-current/60">{c === "all" ? works.length : works.filter((w) => w.category === c).length}</span>
            </button>
          ))}
        </div>
      )}
      <div className="relative left-1/2 mt-8 w-screen -translate-x-1/2 px-1.5">
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((w, i) => (
            <WorkCard key={w.id} work={w} locale={locale} dict={dict} priority={i < 3} />
          ))}
        </div>
      </div>
    </>
  );
}
