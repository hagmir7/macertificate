import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { locales, type Locale } from "./catalog";
import { localePath } from "./paths";
import { requestOrigin } from "./request-origin";

export const requestSite = cache(async () => {
  const h = await headers();
  const origin = requestOrigin(
    h,
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );
  const supplied = h.get("x-substudio-page-url");
  const current = supplied ? new URL(supplied, origin) : new URL(origin);
  return { origin, current };
});

export function alternateUrls(origin: string, path: string, search = "") {
  return Object.fromEntries([
    ...locales.map((locale) => [
      locale,
      `${origin}${localePath(locale, path)}${search}`,
    ]),
    ["x-default", `${origin}${localePath("en", path)}${search}`],
  ]);
}

export async function pageMetadata({
  locale,
  path = "",
  title,
  description,
  noindex = false,
}: {
  locale: Locale;
  path?: string;
  title: string;
  description: string;
  noindex?: boolean;
}): Promise<Metadata> {
  const { origin, current } = await requestSite();
  const canonical = `${origin}${localePath(locale, path)}${current.search}`;
  const image = new URL("/api/og", origin);
  image.searchParams.set("locale", locale);
  image.searchParams.set("path", path || "/");
  const fullTitle = `${title} — macertificate.com`;
  return {
    title: fullTitle,
    description,
    applicationName: "macertificate.com",
    alternates: {
      canonical,
      languages: alternateUrls(origin, path, current.search),
    },
    robots: {
      index: !noindex && process.env.NEXT_PUBLIC_NOINDEX !== "true",
      follow: true,
      "max-image-preview": "large",
    },
    openGraph: {
      type: "website",
      siteName: "macertificate.com",
      title: fullTitle,
      description,
      url: canonical,
      locale: { en: "en_US", fr: "fr_FR", ar: "ar_MA" }[locale],
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map((l) => ({ en: "en_US", fr: "fr_FR", ar: "ar_MA" })[l]),
      images: [{ url: image.href, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: image.href, alt: title }],
    },
  };
}

export async function pageSchema(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  type = "WebPage",
) {
  const { origin, current } = await requestSite();
  const url = `${origin}${localePath(locale, path)}${current.search}`;
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: locale,
    isPartOf: { "@id": `${origin}/#website` },
    publisher: { "@id": `${origin}/#organization` },
  };
}
