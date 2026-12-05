import type { MetadataRoute } from "next";
import { locales } from "@/lib/catalog";
import { getTemplates } from "@/lib/api";
import { localePath } from "@/lib/paths";
import { alternateUrls, requestSite } from "@/lib/seo";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const activeTemplates = await getTemplates();
  const { origin: base } = await requestSite();
  const routes = [
    "",
    "/certificates",
    "/planners",
    "/timetables",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
    ...new Set(activeTemplates.map((t) => `/${t.category}/${t.tool}`)),
  ];
  return locales.flatMap((l) =>
    routes.map((r) => ({
      url: `${base}${localePath(l, r)}`,
      alternates: {
        languages: alternateUrls(base, r),
      },
    })),
  );
}
