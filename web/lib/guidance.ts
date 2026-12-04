import editorial from "../../shared/editorial.json";
import common from "../../shared/guidance.json";
import type { Locale } from "./catalog";
export function guidance(locale: Locale, tool: string) {
  return [
    (editorial as Record<string, Record<string, string>>)[tool]?.[locale] || "",
    ...common[locale],
  ];
}
