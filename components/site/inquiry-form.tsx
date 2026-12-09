"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { submitInquiry, type InquiryState } from "@/lib/actions/inquiry";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/types";

const initial: InquiryState = { status: "idle" };

function ChipGroup({
  name,
  legend,
  options,
  required,
  invalid,
  defaultIndex,
}: {
  name: string;
  legend: string;
  options: string[];
  required?: boolean;
  invalid?: boolean;
  defaultIndex?: number;
}) {
  return (
    <fieldset aria-invalid={invalid || undefined}>
      <legend className={`mb-3 text-sm font-semibold ${invalid ? "text-red-700" : ""}`}>
        {legend}
        {required && <span className="ml-1 text-gold-dark">*</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((label, i) => (
          <label key={label}>
            <input type="radio" name={name} value={i} className="peer sr-only" required={required && i === 0} defaultChecked={i === defaultIndex} />
            <span className="chip">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-line pb-3">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">{n}</span>
      <h3 className="font-bold tracking-tight">{title}</h3>
    </div>
  );
}

export function InquiryForm({
  locale,
  dict,
  privacyHref,
  preset,
}: {
  locale: Locale;
  dict: Dictionary["form"];
  privacyHref: string;
  /** Event type index chosen before landing on the form (e.g. from the home page). */
  preset?: number;
}) {
  const [state, action, pending] = useActionState(submitInquiry, initial);
  const bad = new Set(state.fields ?? []);

  if (state.status === "success") {
    return (
      <div className="rounded-3xl bg-white p-8 text-center md:p-14" role="status">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-2xl text-gold-dark">✓</div>
        <h3 className="mt-6 text-2xl font-bold">{dict.successTitle}</h3>
        <p className="mt-3 text-ink/70">{dict.successBody}</p>
        <button type="button" className="btn btn-dark mt-8" onClick={() => window.location.reload()}>
          {dict.another}
        </button>
      </div>
    );
  }

  const label = (text: string, required?: boolean, optional?: boolean) => (
    <span className="mb-2 block text-sm font-semibold">
      {text}
      {required && <span className="ml-1 text-gold-dark">*</span>}
      {optional && <span className="ml-1 font-normal text-mute">({dict.optional})</span>}
    </span>
  );

  return (
    <form
      // Submitting manually keeps the typed values if validation fails (form actions reset the form).
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-8 rounded-3xl border border-line bg-white p-6 shadow-[0_30px_80px_-40px_rgb(11_11_12/0.25)] md:p-10"
    >
      <input type="hidden" name="locale" value={locale} />
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Step n={1} title={dict.steps[0]} />
      <ChipGroup
        key={preset ?? "none"}
        name="event_type"
        legend={dict.eventType}
        options={dict.eventTypes}
        required
        invalid={bad.has("event_type")}
        defaultIndex={preset}
      />
      <div className="grid gap-8 md:grid-cols-2">
        <ChipGroup name="attendees" legend={dict.attendees} options={dict.attendeeOptions} />
        <ChipGroup name="budget" legend={dict.budget} options={dict.budgetOptions} />
      </div>

      <label className="block">
        {label(dict.eventDate, false, true)}
        <input name="event_date" className="field" placeholder={dict.eventDatePlaceholder} maxLength={100} />
      </label>

      <Step n={2} title={dict.steps[1]} />
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block">
          {label(dict.name, true)}
          <input name="name" className="field" required maxLength={100} autoComplete="name" aria-invalid={bad.has("name") || undefined} />
        </label>
        <label className="block">
          {label(dict.company, true)}
          <input name="company" className="field" required maxLength={150} autoComplete="organization" aria-invalid={bad.has("company") || undefined} />
        </label>
        <label className="block">
          {label(dict.email, true)}
          <input name="email" type="email" className="field" required maxLength={200} autoComplete="email" aria-invalid={bad.has("email") || undefined} />
        </label>
        <label className="block">
          {label(dict.phone, false, true)}
          <input name="phone" type="tel" className="field" maxLength={40} autoComplete="tel" />
        </label>
      </div>

      <Step n={3} title={dict.steps[2]} />
      <label className="block">
        {label(dict.message, true)}
        <textarea name="message" className="field min-h-36 resize-y" required maxLength={5000} placeholder={dict.messagePlaceholder} aria-invalid={bad.has("message") || undefined} />
      </label>

      <div className="rounded-2xl bg-paper-2 p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0 accent-ink" aria-invalid={bad.has("consent") || undefined} />
          <span className="text-sm">
            <span className="font-semibold">
              {dict.consent} <span className="text-gold-dark">*</span>
            </span>
            <span className="mt-1 block text-ink/60">{dict.consentDetail}</span>
            <Link href={privacyHref} className="mt-1 inline-block underline underline-offset-4" target="_blank">
              {dict.privacyLink}
            </Link>
          </span>
        </label>
      </div>

      {state.status === "error" && state.error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {dict.errors[state.error]}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-dark w-full text-base disabled:opacity-60 md:w-auto md:px-10">
        {pending ? dict.sending : `${dict.submit} →`}
      </button>
    </form>
  );
}
