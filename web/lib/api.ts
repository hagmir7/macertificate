import { templates as bundled } from "./catalog";
import { templateSchema } from "./template-schema";
export async function getTemplates() {
  if (!process.env.API_URL) return bundled;
  try {
    const r = await fetch(`${process.env.API_URL}/templates`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) throw Error("Catalog unavailable");
    const data: unknown = await r.json();
    if (!Array.isArray(data)) throw Error("Invalid catalog");
    return data.map((row) => templateSchema.parse(row.spec));
  } catch (error) {
    console.warn(
      "Using bundled catalog:",
      error instanceof Error ? error.message : "API error",
    );
    return bundled;
  }
}
export async function getTool(slug: string) {
  if (!process.env.API_URL) return null;
  try {
    const r = await fetch(
      `${process.env.API_URL}/tools/${encodeURIComponent(slug)}`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(3000) },
    );
    if (!r.ok) return null;
    return (await r.json()) as {
      tool: {
        translations: Record<
          string,
          {
            title?: string;
            intro?: string;
            meta_title?: string;
            meta_description?: string;
          }
        >;
      };
      faqs: {
        translations: Record<string, { question: string; answer: string }>;
      }[];
    };
  } catch {
    return null;
  }
}
