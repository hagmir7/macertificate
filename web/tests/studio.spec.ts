import { test, expect } from "@playwright/test";
test("language typography and mobile navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem("substudio-consent", "essential"),
  );
  for (const locale of ["en", "fr", "ar"]) {
    await page.goto(locale === "en" ? "/" : `/${locale}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("body")).toHaveCSS("font-size", "16px");
    const family = await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(family).toContain(
      locale === "ar" ? "Readex Pro Variable" : "manrope",
    );
    await expect(page.getByRole("navigation")).toBeHidden();
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(page.getByRole("navigation")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  }
  await page.goto("/fr/planners/weekly");
  await expect(page.getByLabel("Cases du planning")).toHaveCSS(
    "font-size",
    "16px",
  );
  for (const note of await page.locator("small").all()) {
    await expect(note).toHaveCSS("font-size", "16px");
  }
});
test("gallery filters and editor exports", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Create free printables worth keeping.",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Planners", exact: true }).click();
  await expect(page.locator(".template-card")).toHaveCount(2);
  await page
    .getByRole("button", { name: "All templates", exact: true })
    .click();
  await page
    .getByPlaceholder("Search for a little inspiration…")
    .fill("Classic Gold");
  await expect(page.locator(".template-card")).toHaveCount(6);
  await page.locator(".template-card").first().click();
  await page
    .getByLabel("Recipient name", { exact: true })
    .fill("Samira El Amrani");
  await expect(page.locator(".field-recipient")).toHaveText("Samira El Amrani");
  await page.getByLabel("Accent color", { exact: true }).fill("#344b62");
  const image = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save image", exact: true }).click();
  expect((await image).suggestedFilename()).toMatch(/\.png$/);
  const pdf = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF", exact: true }).click();
  expect((await pdf).suggestedFilename()).toMatch(/\.pdf$/);
  await page.screenshot({
    path: "../artifacts/editor-desktop.png",
    fullPage: true,
  });
});
test("Arabic RTL and mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.getByRole("button", { name: "حسنًا", exact: true }).click();
  const bounds = await page
    .locator(".thumbnail")
    .first()
    .evaluate((el) => {
      const a = el.getBoundingClientRect();
      const b = el.querySelector(".document")!.getBoundingClientRect();
      return {
        left: Math.max(a.left, b.left),
        right: Math.min(a.right, b.right),
      };
    });
  expect(bounds.right - bounds.left).toBeGreaterThan(100);
  await page.screenshot({
    path: "../artifacts/home-ar-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.goto("/ar/certificates/appreciation");
  await page
    .getByLabel("اسم المستلم", { exact: true })
    .fill("عَبْدُ الرَّحْمَن — Alex ١٢٣");
  await expect(page.locator(".field-recipient")).toContainText("عَبْدُ الرَّحْمَن");
});
test("French routes, grid editor and static pages", async ({ page }) => {
  await page.goto("/fr/planners/weekly");
  await page
    .getByLabel("Cases du planning", { exact: false })
    .fill("Réunion\nLecture");
  await expect(page.locator(".planner-table")).toContainText("Réunion");
  for (const path of ["about", "contact", "privacy", "terms", "cookies"]) {
    const response = await page.goto(`/fr/${path}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
  }
  await page.goto("/fr/unknown");
  await expect(page.getByText("404", { exact: true })).toBeVisible();
});
test("desktop homepage", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.getByRole("button", { name: "Got it" }).click();
  await page.screenshot({
    path: "../artifacts/home-desktop.png",
    fullPage: true,
  });
});
