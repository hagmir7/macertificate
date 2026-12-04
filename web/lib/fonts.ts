import manifest from "../../shared/fonts.json";
import type { Locale } from "./catalog";
export const documentFonts = manifest;
export function defaultDocumentFont(locale: Locale, type = "free") {
  return type === "grid" ? "sans" : locale === "ar" ? "tajawal" : "serif";
}
export function resolveDocumentFont(id: string, locale: Locale) {
  return (
    documentFonts.find((f) => f.id === id && f.locales.includes(locale)) ||
    documentFonts.find((f) => f.id === defaultDocumentFont(locale))!
  );
}
const embeds = new Map<string, Promise<string>>();
export function embedDocumentFont(id: string, locale: Locale) {
  const font = resolveDocumentFont(id, locale);
  if (!embeds.has(font.id))
    embeds.set(
      font.id,
      Promise.all(
        [
          [font.regular, 400],
          [font.bold, 700],
        ].map(async ([name, weight]) => {
          const res = await fetch(`/fonts/${name}`);
          if (!res.ok) throw Error("Font unavailable");
          const url = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            res
              .blob()
              .then((blob) => reader.readAsDataURL(blob))
              .catch(reject);
          });
          return `@font-face{font-family:"${font.family}";font-style:normal;font-weight:${weight};src:url("${url}") format("truetype");}`;
        }),
      )
        .then((rules) => rules.join("\n"))
        .catch((error) => {
          embeds.delete(font.id);
          throw error;
        }),
    );
  return embeds.get(font.id)!;
}
