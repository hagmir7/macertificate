import { notFound } from "next/navigation";
import { JsonLd, ToolDirectory } from "@/components/Seo";
import { homeCopy } from "@/lib/seo-content";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { getTemplates } from "@/lib/api";
import { Gallery } from "@/components/Studio";
import type { Locale } from "@/lib/catalog";
import type { Metadata } from "next";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!homeCopy[locale]) notFound();
  return pageMetadata({ locale, ...homeCopy[locale] });
}
export default async function Home({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  if (!homeCopy[locale]) notFound();
  const items = await getTemplates();
  return (
    <>
      <JsonLd
        data={await pageSchema(
          locale,
          "",
          homeCopy[locale].title,
          homeCopy[locale].description,
          "CollectionPage",
        )}
      />
      <Gallery items={items} locale={locale}>
        <ToolDirectory locale={locale} items={items} />
      </Gallery>
    </>
  );
}
