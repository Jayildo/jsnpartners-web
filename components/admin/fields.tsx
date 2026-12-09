"use client";

type BiProps = {
  name: string;
  label: string;
  ko?: string;
  en?: string;
  multiline?: boolean;
  rows?: number;
  requiredKo?: boolean;
  hint?: string;
  placeholderKo?: string;
  placeholderEn?: string;
};

/** Korean and English inputs side by side: `${name}_ko` / `${name}_en`, or `${name}.ko` / `${name}.en` with dotted names. */
export function BiField({ name, label, ko = "", en = "", multiline, rows = 3, requiredKo, hint, placeholderKo, placeholderEn }: BiProps) {
  const dotted = name.includes(".");
  const nameKo = dotted ? `${name}.ko` : `${name}_ko`;
  const nameEn = dotted ? `${name}.en` : `${name}_en`;
  // Plain render helper (not a component) so inputs keep focus across re-renders.
  const input = (props: { n: string; v: string; lang: "KO" | "EN"; ph?: string; req?: boolean }) =>
    multiline ? (
      <textarea name={props.n} defaultValue={props.v} rows={rows} required={props.req} placeholder={props.ph} className="field !min-h-0 resize-y" lang={props.lang.toLowerCase()} />
    ) : (
      <input name={props.n} defaultValue={props.v} required={props.req} placeholder={props.ph} className="field !min-h-11 !py-2.5" lang={props.lang.toLowerCase()} />
    );

  return (
    <div>
      <p className="mb-2 text-sm font-semibold">
        {label}
        {requiredKo && <span className="ml-1 text-gold-dark">*</span>}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink/45">국문</span>
          {input({ n: nameKo, v: ko, lang: "KO", ph: placeholderKo, req: requiredKo })}
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink/45">English</span>
          {input({ n: nameEn, v: en, lang: "EN", ph: placeholderEn })}
        </label>
      </div>
      {hint && <p className="mt-1.5 text-xs text-ink/50">{hint}</p>}
    </div>
  );
}

export function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white/60 p-5 md:p-7">
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 text-sm text-ink/55">{description}</p>}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}

export function TextField({ name, label, defaultValue, hint, type = "text", required, placeholder }: { name: string; label: string; defaultValue?: string; hint?: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">
        {label}
        {required && <span className="ml-1 text-gold-dark">*</span>}
      </span>
      <input name={name} type={type} defaultValue={defaultValue} required={required} placeholder={placeholder} className="field !min-h-11 !py-2.5" />
      {hint && <span className="mt-1.5 block text-xs text-ink/50">{hint}</span>}
    </label>
  );
}

export function Toggle({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-5 w-5 accent-ink" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-ink/50">{hint}</span>}
      </span>
    </label>
  );
}
