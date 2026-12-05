import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("English has clean root URLs, canonical metadata, and legacy redirects", async ({
  page,
  baseURL,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL(baseURL!).origin,
  );
  const legacy = await page.request.get(
    "/en/certificates/appreciation?template=appreciation-modern",
    { maxRedirects: 0 },
  );
  expect([307, 308]).toContain(legacy.status());
  expect(new URL(legacy.headers().location, page.url()).pathname).toBe(
    "/certificates/appreciation",
  );
  expect(new URL(legacy.headers().location, page.url()).search).toBe(
    "?template=appreciation-modern",
  );
  const links = await page
    .locator("a[href]")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")!));
  expect(links.some((link) => /^\/en(?:\/|$)/.test(link))).toBe(false);
  const sitemap = await page.request.get("/sitemap.xml");
  expect(await sitemap.text()).not.toContain(`${new URL(baseURL!).origin}/en`);
});

test("navigation, transitions, and language switching preserve the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Planners", exact: true })
    .click();
  await expect(page).toHaveURL(/\/planners$/);
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Planners", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-route-transition]")).toHaveCSS(
    "animation-name",
    "page-enter",
  );
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("link", { name: "Français", exact: true }).click();
  await expect(page).toHaveURL(/\/fr\/planners$/);
  await expect(page.locator("body")).toHaveCSS("font-size", "16px");
  expect(
    await page
      .locator("body")
      .evaluate((node) => getComputedStyle(node).fontFamily),
  ).toContain("manrope");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-route-transition]")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("Arabic selected font is used for preview, transparent PNG, and PDF", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("substudio-consent", "essential"),
  );
  await page.goto("/ar/certificates/appreciation");
  const font = page.getByRole("combobox", { name: "الخط", exact: true });
  await expect(font.locator("option")).toHaveCount(3);
  await font.selectOption("lateef");
  await expect(page.locator("[data-document]")).toHaveAttribute(
    "data-font",
    "lateef",
  );
  await font.selectOption("tajawal");
  await page
    .getByLabel("اسم المستلم", { exact: true })
    .fill("سَمِيرَة — Camille ١٢٣");
  expect(
    await page
      .locator("[data-document]")
      .evaluate((node) => getComputedStyle(node).fontFamily),
  ).toContain("Studio Tajawal");
  await page.getByRole("checkbox", { name: /خلفية شفافة/ }).check();
  await expect(page.locator("[data-document]")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  const imageDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "حفظ صورة", exact: true }).click();
  const image = await imageDownload;
  await image.saveAs("../artifacts/transparent-arabic.png");
  const imageBytes = await readFile((await image.path())!);
  const alpha = await page.evaluate(
    async (bytes) => {
      const bitmap = await createImageBitmap(
        new Blob([new Uint8Array(bytes)], { type: "image/png" }),
      );
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      return {
        corner: data[3],
        hasArtwork: data.some((value, index) => index % 4 === 3 && value > 0),
      };
    },
    [...imageBytes],
  );
  expect(alpha.corner).toBe(0);
  expect(alpha.hasArtwork).toBe(true);
  const pdfDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "تحميل PDF", exact: true }).click();
  const pdf = await pdfDownload;
  await pdf.saveAs("../artifacts/tajawal-arabic.pdf");
  const pdfBytes = await readFile((await pdf.path())!);
  expect(pdfBytes.toString("latin1")).toContain("Tajawal");
  expect(pdfBytes.toString("latin1")).not.toContain("DejaVuSans");
});

test("all informational pages have content and expanded FAQs are available", async ({
  page,
}) => {
  for (const prefix of ["", "/fr", "/ar"]) {
    for (const slug of [
      "about",
      "contact",
      "privacy",
      "terms",
      "cookies",
      "cookie-settings",
    ]) {
      const response = await page.goto(`${prefix}/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toBeVisible();
      expect(await page.locator("main section").count()).toBeGreaterThanOrEqual(
        2,
      );
    }
  }
  await page.goto("/");
  expect(await page.locator("#faq details").count()).toBeGreaterThanOrEqual(10);
});

test("cookie settings save and clear real browser preferences", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("substudio-consent", "essential"),
  );
  await page.goto("/cookie-settings");
  await page
    .getByRole("button", { name: "Clear saved preference", exact: true })
    .click();
  expect(
    await page.evaluate(() => localStorage.getItem("substudio-consent")),
  ).toBeNull();
  await expect(
    page.getByRole("complementary", { name: "Cookie preferences" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save essential-only choice", exact: true })
    .click();
  expect(
    await page.evaluate(() => localStorage.getItem("substudio-consent")),
  ).toBe("essential");
  await expect(
    page.getByRole("complementary", { name: "Cookie preferences" }),
  ).toBeHidden();
});
