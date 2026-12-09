"use client";

import type { ActionResult } from "@/lib/actions/admin";

export function SaveBar({ state, pending, label = "저장" }: { state: ActionResult; pending: boolean; label?: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-10 flex flex-wrap items-center gap-4 border-t border-ink/10 bg-[#f6f6f4]/95 px-5 py-4 backdrop-blur lg:-mx-10 lg:px-10">
      <button type="submit" disabled={pending} className="btn btn-dark !min-h-11 disabled:opacity-60">
        {pending ? "저장 중…" : label}
      </button>
      {state.message && (
        <p key={state.at} className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="status">
          {state.message}
        </p>
      )}
    </div>
  );
}
