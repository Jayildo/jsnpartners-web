import type { MetadataRoute } from "next";
import { getPublishedWorks } from "@/lib/data";
import { SITE_URL } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const works = await getPublishedWorks();
  const paths = ["", "/works", "/contact", "/privacy", ...works.map((w) => `/works/${w.slug}`)];
  return paths.flatMap((p) =>
    (["ko", "en"] as const).map((l) => ({
      url: `${SITE_URL}/${l}${p}`,
      alternates: { languages: { ko: `${SITE_URL}/ko${p}`, en: `${SITE_URL}/en${p}` } },
    })),
  );
}
