import { Breadcrumbs, JsonLd } from "@/components/Seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { toolCopy } from "@/lib/seo-content";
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
  const items = await getTemplates();
  if (!items.some((t) => t.category === category && t.tool === tool))
    notFound();
  const record = await getTool(tool);
  const text = record?.tool.translations[locale];
  return pageMetadata({
    locale,
    path: `/${category}/${tool}`,
    title:
      text?.meta_title?.replace(
        /\s*[—–-]\s*(?:Substudio|macertificate\.com)$/i,
        "",
      ) || toolCopy(locale, tool).title,
    description: text?.meta_description || toolCopy(locale, tool).description,
  });
}
export default async function Tool({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale; category: string; tool: string }>;
  searchParams: Promise<{ template?: string }>;
}) {
  const { locale, category, tool } = await params;
  if (!copy[locale]) notFound();
  const q = await searchParams;
  const items = await getTemplates();
  const choices = items.filter(
    (t) => t.category === category && t.tool === tool,
  );
  if (!choices.length) notFound();
  const t = choices.find((t) => t.slug === q.template) || choices[0];
  const record = await getTool(tool);
  const faqs = record?.faqs.map((f) => f.translations[locale]).filter(Boolean);
  const text = toolCopy(locale, tool);
  const schema = await pageSchema(
    locale,
    `/${category}/${tool}`,
    text.title,
    text.description,
  );
  return (
    <>
      <JsonLd data={schema} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: text.title,
          description: text.description,
          url: schema.url,
          inLanguage: locale,
          applicationCategory: "DesignApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
        }}
      />
      <JsonLd
        data={{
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
        }}
      />
      <Editor
        key={t.slug}
        locale={locale}
        template={t}
        items={items}
        faqs={faqs}
        breadcrumbs={
          <Breadcrumbs
            locale={locale}
            category={category}
            title={defaults(locale, tool).title}
          />
        }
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
