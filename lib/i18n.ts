import { DEFAULT_LOCALE, LOCALES, type Locale, type Localized } from "./types";

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function toLocale(value: string | null | undefined): Locale {
  return value && hasLocale(value) ? value : DEFAULT_LOCALE;
}

/** Pick a localized string, falling back to Korean when the English text is empty. */
export function pick(value: Localized, locale: Locale): string {
  return (locale === "en" ? value.en : value.ko) || value.ko || value.en;
}

/** Same as pick, for `<field>_ko` / `<field>_en` columns on a record. */
export function field<T extends object>(record: T, name: string, locale: Locale): string {
  const r = record as Record<string, unknown>;
  const ko = (r[`${name}_ko`] as string) ?? "";
  const en = (r[`${name}_en`] as string) ?? "";
  return (locale === "en" ? en : ko) || ko || en;
}

export function localePath(locale: Locale, path = "") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}
