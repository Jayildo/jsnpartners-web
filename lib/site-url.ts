// NEXT_PUBLIC_SITE_URL is set only once the site goes live on its real domain.
// Until then (MVP preview on *.vercel.app) we use the Vercel URL and keep the site out of search engines.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const IS_LIVE = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")
).replace(/\/$/, "");
