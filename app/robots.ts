import type { MetadataRoute } from "next";
import { IS_LIVE, SITE_URL } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  if (!IS_LIVE) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
