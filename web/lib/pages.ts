import pages from "../messages/pages.json";
import type { Locale } from "./catalog";
export type PageContent = {
  title: string;
  description: string;
  sections: { title: string; text: string[]; items?: string[] }[];
};
export const content: Record<Locale, Record<string, PageContent>> = pages;
