"use client";

import { useTransition } from "react";

/** Small button that runs a server action, with an optional confirm prompt. */
export function ActionButton({ run, children, confirmText, className = "" }: { run: () => Promise<unknown>; children: React.ReactNode; confirmText?: string; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          try {
            await run();
          } catch (e) {
            // redirect() inside an action surfaces as a thrown navigation signal; let Next handle it.
            if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
            if (e && typeof e === "object" && "digest" in e && String((e as { digest: string }).digest).startsWith("NEXT_REDIRECT")) throw e;
            window.alert(`처리하지 못했습니다: ${e instanceof Error ? e.message : e}`);
          }
        });
      }}
      className={`rounded-md px-2 py-1 text-sm disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}
