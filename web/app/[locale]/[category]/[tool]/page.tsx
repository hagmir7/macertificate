import { localePath } from "@/lib/paths";
import ToolGuide from "@/components/ToolGuide";
import { getTemplates, getTool } from "@/lib/api";
import { notFound } from "next/navigation";
import { Editor } from "@/components/Studio";
import { faqEntries } from "@/lib/faqs";
import { defaults, copy, type Locale } from "@/lib/catalog";
export const revalidate = 300;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; category: string; tool: string }>;
}) {
  const { locale, category, tool } = await params;
  if (!copy[locale]) notFound();
  const record = await getTool(tool);
  const text = record?.tool.translations[locale];
  return {
    title: text?.meta_title || `${defaults(locale, tool).title} — Substudio`,
    description: text?.meta_description || copy[locale].intro,
    alternates: {
      canonical: localePath(locale, `/${category}/${tool}`),
      languages: Object.fromEntries(
        (["ar", "fr", "en"] as const).map((l) => [
          l,
          localePath(l, `/${category}/${tool}`),
        ]),
      ),
    },
  };
}
export default async function Tool({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale; category: string; tool: string }>;
  searchParams: Promise<{ template?: string }>;
}) {
  const { locale, category, tool } = await params;
  const q = await searchParams;
  const items = await getTemplates();
  const choices = items.filter(
    (t) => t.category === category && t.tool === tool,
  );
  if (!choices.length) notFound();
  const t = choices.find((t) => t.slug === q.template) || choices[0];
  const record = await getTool(tool);
  const faqs = record?.faqs.map((f) => f.translations[locale]).filter(Boolean);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqEntries(locale, faqs).map((entry) => ({
              "@type": "Question",
              name: entry.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: entry.answer,
              },
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Editor
        key={t.slug}
        locale={locale}
        template={t}
        items={items}
        faqs={faqs}
      >
        <ToolGuide
          locale={locale}
          tool={tool}
          paragraphs={record?.tool.translations[locale]?.intro?.split(/\n\n+/)}
        />
      </Editor>
    </>
  );
}
