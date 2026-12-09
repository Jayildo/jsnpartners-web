"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { InquiryForm } from "./inquiry-form";

/** Reads ?type=<index> (set by the event-type cards) and preselects it in the form. */
export function InquiryFormWithPreset(props: Omit<ComponentProps<typeof InquiryForm>, "preset">) {
  const raw = useSearchParams().get("type");
  const n = raw === null ? NaN : Number(raw);
  const preset = Number.isInteger(n) && n >= 0 && n < props.dict.eventTypes.length ? n : undefined;
  return <InquiryForm {...props} preset={preset} />;
}
