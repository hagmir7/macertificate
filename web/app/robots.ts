import type { MetadataRoute } from "next";
import { requestSite } from "@/lib/seo";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { origin } = await requestSite();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${origin}/sitemap.xml`,
  };
}
