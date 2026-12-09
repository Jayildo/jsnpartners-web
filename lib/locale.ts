import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale } from "./i18n";
import type { Locale } from "./types";

/** Current locale from the [lang] root segment; 404 for anything else. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!value || !hasLocale(value)) notFound();
  return value;
}
