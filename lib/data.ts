import { cacheLife, cacheTag } from "next/cache";
import { SEED_CLIENTS, SEED_WORKS } from "./seed";
import { normalizeSettings } from "./settings";
import { createPublicClient } from "./supabase/public";
import { isSupabaseConfigured } from "./supabase/env";
import type { Client, SiteSettings, Work } from "./types";

export const TAGS = { works: "works", clients: "clients", settings: "settings" } as const;

const seedWorks: Work[] = SEED_WORKS.map((w) => ({ ...w, id: w.slug }));
const seedClients: Client[] = SEED_CLIENTS.map((c, i) => ({ ...c, id: `seed-${i}` }));

/** Published works, ordered for display. Cached until an admin edit calls updateTag("works"). */
export async function getPublishedWorks(): Promise<Work[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.works);

  if (!isSupabaseConfigured) return seedWorks.filter((w) => w.published);

  const { data, error } = await createPublicClient()
    .from("works")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("event_date", { ascending: false, nullsFirst: false });

  if (error) throw new Error(`Failed to load works: ${error.message}`);
  return (data ?? []) as Work[];
}

export async function getPublishedWork(slug: string): Promise<Work | null> {
  const works = await getPublishedWorks();
  return works.find((w) => w.slug === slug) ?? null;
}

export async function getPublishedClients(): Promise<Client[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.clients);

  if (!isSupabaseConfigured) return seedClients;

  const { data, error } = await createPublicClient()
    .from("clients")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (error) throw new Error(`Failed to load clients: ${error.message}`);
  return (data ?? []) as Client[];
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);

  if (!isSupabaseConfigured) return normalizeSettings({});

  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select("data")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw new Error(`Failed to load settings: ${error.message}`);
  return normalizeSettings(data?.data ?? {});
}
