export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False in local preview without credentials: the site then serves seed content read-only. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** This site shares a Supabase project with other apps, so everything lives in its own schema and bucket. */
export const DB_SCHEMA = "jsn";
export const MEDIA_BUCKET = "jsn-media";
