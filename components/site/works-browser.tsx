"use client";

import { useMemo, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale, Work, WorkCategory } from "@/lib/types";
import { WorkCard } from "./work-card";

export function WorksBrowser({ works, locale, dict }: { works: Work[]; locale: Locale; dict: Dictionary }) {
  const [active, setActive] = useState<WorkCategory | "all">("all");
  const categories = useMemo(() => Array.from(new Set(works.map((w) => w.category))), [works]);
  const shown = active === "all" ? works : works.filter((w) => w.category === active);

  if (!works.length) return <p className="mt-16 text-ink/60">{dict.works.empty}</p>;

  return (
    <>
      {categories.length > 1 && (
        <div className="mt-12 flex flex-wrap gap-2" role="toolbar" aria-label="Filter">
          {(["all", ...categories] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={active === c}
              onClick={() => setActive(c)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                active === c ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink/50"
              }`}
            >
              {c === "all" ? dict.works.filterAll : dict.categories[c]}
              <span className="ml-1.5 text-current/50">{c === "all" ? works.length : works.filter((w) => w.category === c).length}</span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((w, i) => (
          <WorkCard key={w.id} work={w} locale={locale} dict={dict} priority={i < 3} />
        ))}
      </div>
    </>
  );
}
