import { test, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const tools = [
  "appreciation",
  "excellence",
  "participation",
  "graduation",
  "attendance",
  "achievement",
]
  .map((t) => `/certificates/${t}`)
  .concat(["/planners/weekly", "/planners/monthly", "/timetables/school"]);
const paths = [
  "",
  "/certificates",
  "/planners",
  "/timetables",
  ...tools,
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/cookie-settings",
];
const languages = ["en", "fr", "ar"] as const;
const localized = (locale: string, path: string) =>
  `${locale === "en" ? "" : `/${locale}`}${path}` || "/";
let origin: string;
test.beforeEach(async ({ baseURL }) => {
  origin = new URL(baseURL!).origin;
});

for (const locale of languages) {
  test(`${locale}: all 19 pages have unique metadata and valid structured data`, async ({
    page,
    request,
  }) => {
    test.setTimeout(120_000);
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of paths) {
      const route = localized(locale, path);
      const response = await request.get(route, {
        headers: { "user-agent": "Twitterbot" },
      });
      expect(response.status(), route).toBe(200);
      const data = await page.evaluate(
        (html) => {
          const doc = new DOMParser().parseFromString(html, "text/html");
          const meta = (name: string) =>
            doc
              .querySelector(`meta[name="${name}"],meta[property="${name}"]`)
              ?.getAttribute("content");
          return {
            title: doc.title,
            description: meta("description"),
            canonical: doc
              .querySelector('link[rel="canonical"]')
              ?.getAttribute("href"),
            alternates: Object.fromEntries(
              [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map(
                (n) => [n.getAttribute("hreflang"), n.getAttribute("href")],
              ),
            ),
            robots: meta("robots"),
            ogTitle: meta("og:title"),
            ogUrl: meta("og:url"),
            image: meta("og:image"),
            twitter: meta("twitter:card"),
            h1Count: doc.querySelectorAll("h1").length,
            lang: doc.documentElement.lang,
            schemas: [
              ...doc.querySelectorAll('script[type="application/ld+json"]'),
            ].map((n) => JSON.parse(n.textContent || "null")),
            faqCount: doc.querySelectorAll("#faq details").length,
            directLinks: [...doc.querySelectorAll("a[href]")].map((n) =>
              n.getAttribute("href"),
            ),
          };
        },
        await response.text(),
      );
      expect(data.lang, route).toBe(locale);
      expect(data.h1Count, route).toBe(1);
      expect(data.title, route).toContain("macertificate.com");
      expect(titles.has(data.title), route).toBe(false);
      expect(data.description?.length, route).toBeGreaterThan(40);
      expect(descriptions.has(data.description!), route).toBe(false);
      titles.add(data.title);
      descriptions.add(data.description!);
      expect(new URL(data.canonical!).href, route).toBe(`${origin}${route}`);
      for (const language of languages)
        expect(new URL(data.alternates[language]!).href, route).toBe(
          `${origin}${localized(language, path)}`,
        );
      expect(new URL(data.alternates["x-default"]!).href).toBe(
        `${origin}${localized("en", path)}`,
      );
      expect(data.ogUrl).toBe(data.canonical);
      expect(data.ogTitle).toBe(data.title);
      expect(data.twitter).toBe("summary_large_image");
      expect(data.image).toContain(`${origin}/api/og?`);
      expect(data.robots).toContain(
        path === "/cookie-settings" ? "noindex" : "index",
      );
      if (path !== "/cookie-settings")
        expect(data.robots).not.toContain("noindex");
      const webPage = data.schemas.find((s) =>
        ["WebPage", "CollectionPage", "AboutPage", "ContactPage"].includes(
          s["@type"],
        ),
      );
      expect(new URL(webPage?.url).href).toBe(new URL(data.canonical!).href);
      if (tools.includes(path)) {
        expect(
          data.schemas.find((s) => s["@type"] === "WebApplication")
            ?.isAccessibleForFree,
        ).toBe(true);
        expect(
          data.schemas.find((s) => s["@type"] === "FAQPage")?.mainEntity.length,
        ).toBe(data.faqCount);
      }
      if (path === "")
        for (const tool of tools)
          expect(data.directLinks).toContain(localized(locale, tool));
    }
  });
}

test("canonical uses the current host and full query, with safe internal headers", async ({
  page,
  request,
}) => {
  const route =
    "/fr/certificates/appreciation?template=appreciation-modern&source=share";
  const alternateOrigin = new URL(origin);
  alternateOrigin.hostname = "127.0.0.1";
  const alternate = alternateOrigin.origin;
  await page.goto(`${alternate}${route}`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${alternate}${route}`,
  );
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
    "href",
    `${alternate}/certificates/appreciation?template=appreciation-modern&source=share`,
  );
  const response = await request.get("/about", {
    headers: {
      "x-substudio-page-url": "https://wrong.example/bad",
      "user-agent": "Googlebot",
    },
  });
  const html = await response.text();
  expect(html).toContain(`rel="canonical" href="${origin}/about"`);
  expect(html).not.toContain("wrong.example");
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Planners", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator('link[rel="canonical"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    )
    .toEqual([`${origin}/planners`]);
  await page.locator(".template-card").first().click();
  await expect(page).toHaveURL(/\/planners\/weekly\?template=/);
  await expect
    .poll(() =>
      page
        .locator('link[rel="canonical"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    )
    .toEqual([page.url()]);
});

test("sitemap, robots and 404s agree with the public routes", async ({
  page,
  request,
}) => {
  const alternate = new URL(origin);
  alternate.hostname = "127.0.0.1";
  const sitemapOrigin = alternate.origin;
  const response = await request.get(`${sitemapOrigin}/sitemap.xml`);
  const xml = await response.text();
  const entries = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/xml");
    return [...doc.getElementsByTagName("url")].map((url) => ({
      url: url.getElementsByTagName("loc")[0].textContent,
      links: [
        ...url.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "link"),
      ].map((n) => ({
        lang: n.getAttribute("hreflang"),
        href: n.getAttribute("href"),
      })),
    }));
  }, xml);
  expect(entries).toHaveLength(54);
  expect(new Set(entries.map((e) => e.url)).size).toBe(54);
  for (const entry of entries) {
    expect(entry.url).toContain(`${sitemapOrigin}/`);
    expect(entry.url).not.toMatch(/\/en(?:\/|$)|cookie-settings|\?/);
    expect(entry.links).toHaveLength(4);
    expect(entry.links.some((l) => l.lang === "x-default")).toBe(true);
  }
  const robots = await request.get(`${sitemapOrigin}/robots.txt`);
  expect(await robots.text()).toContain(
    `Sitemap: ${sitemapOrigin}/sitemap.xml`,
  );
  expect(await robots.text()).not.toContain("Disallow: /_next");
  for (const path of [
    "/unknown",
    "/fr/unknown",
    "/planners/appreciation",
    "/certificates/missing",
  ]) {
    const result = await request.get(path, {
      headers: { "user-agent": "Twitterbot" },
    });
    expect(result.status(), path).toBe(404);
    expect(await result.text()).toContain('name="robots" content="noindex"');
  }
});

test("localized social previews are real PNG images", async ({ request }) => {
  test.setTimeout(90_000);
  await mkdir("../artifacts", { recursive: true });
  for (const locale of languages) {
    const response = await request.get(`/api/og?locale=${locale}&path=/`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const png = await response.body();
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    await writeFile(`../artifacts/seo-preview-${locale}.png`, png);
  }
  expect((await request.get("/api/og?locale=en&path=/missing")).status()).toBe(
    404,
  );
});
