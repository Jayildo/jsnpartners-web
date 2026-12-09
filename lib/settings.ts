import { DEFAULT_SETTINGS } from "./seed";
import type { SiteSettings } from "./types";

type Plain = Record<string, unknown>;

function isPlain(v: unknown): v is Plain {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlain(base) || !isPlain(override)) {
    if (Array.isArray(base)) return (Array.isArray(override) ? override : base) as T;
    return (override === undefined || override === null ? base : override) as T;
  }
  const out: Plain = { ...base };
  for (const key of Object.keys(base)) {
    out[key] = deepMerge((base as Plain)[key], override[key]);
  }
  return out as T;
}

/** Settings stored in the DB may be partial or from an older shape: fill gaps from defaults. */
export function normalizeSettings(data: unknown): SiteSettings {
  return deepMerge(DEFAULT_SETTINGS, data);
}
