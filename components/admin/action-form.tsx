"use client";

import { startTransition } from "react";

/**
 * Form that calls a useActionState action without React's automatic form reset,
 * so typed values survive a validation error.
 */
export function ActionForm({ action, className, children }: { action: (data: FormData) => void; className?: string; children: React.ReactNode }) {
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {children}
    </form>
  );
}
