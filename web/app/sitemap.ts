import type { MetadataRoute } from "next";
import { locales } from "@/lib/catalog";
import { getTemplates } from "@/lib/api";
import { localePath } from "@/lib/paths";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const activeTemplates = await getTemplates();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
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
    "/cookie-settings",
    ...new Set(activeTemplates.map((t) => `/${t.category}/${t.tool}`)),
  ];
  return locales.flatMap((l) =>
    routes.map((r) => ({
      url: `${base}${localePath(l, r)}`,
      alternates: {
        languages: Object.fromEntries(
          locales.map((x) => [x, `${base}${localePath(x, r)}`]),
        ),
      },
    })),
  );
}
