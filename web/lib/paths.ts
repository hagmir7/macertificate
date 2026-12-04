import type { Locale } from "./catalog";
export function localePath(locale: Locale, path = "") {
  const suffix = path === "/" ? "" : path.replace(/\/$/, "");
  return (
    `${locale === "en" ? "" : `/${locale}`}${suffix.startsWith("/") || !suffix ? "" : "/"}${suffix}` ||
    "/"
  );
}
export function withoutLocale(path: string) {
  return path.replace(/^\/(en|fr|ar)(?=\/|$)/, "") || "/";
}
export function languageAlternates(path = "") {
  return Object.fromEntries(
    (["en", "fr", "ar"] as const).map((locale) => [
      locale,
      localePath(locale, path),
    ]),
  );
}
