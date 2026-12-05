import { Breadcrumbs, JsonLd, ToolDirectory } from "@/components/Seo";
import { categories, categoryCopy } from "@/lib/seo-content";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { getTemplates } from "@/lib/api";
import { notFound } from "next/navigation";
import { Gallery, Header, Footer, Consent } from "@/components/Studio";
import type { Locale } from "@/lib/catalog";
import { content } from "@/lib/pages";
import { prose } from "@/components/ui";
import { CookieSettings, ContactPanel } from "@/components/PageControls";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; category: string }>;
}) {
  const { locale, category } = await params;
  if (!content[locale]) notFound();
  const page = categories.some((c) => c === category)
    ? categoryCopy[locale][category]
    : Object.hasOwn(content[locale], category)
      ? content[locale][category]
      : undefined;
  if (!page) notFound();
  return pageMetadata({
    locale,
    path: `/${category}`,
    title: page.title,
    description: page.description,
    noindex: category === "cookie-settings",
  });
}
export default async function Category({
  params,
}: {
  params: Promise<{ locale: Locale; category: string }>;
}) {
  const { locale, category } = await params;
  if (!content[locale]) notFound();
  if (["certificates", "planners", "timetables"].includes(category)) {
    const items = await getTemplates();
    const text = categoryCopy[locale][category];
    return (
      <>
        <JsonLd
          data={await pageSchema(
            locale,
            `/${category}`,
            text.title,
            text.description,
            "CollectionPage",
          )}
        />
        <Gallery
          items={items}
          locale={locale}
          category={category}
          breadcrumbs={<Breadcrumbs locale={locale} category={category} />}
        >
          <ToolDirectory items={items} locale={locale} category={category} />
        </Gallery>
      </>
    );
  }
  const page = Object.hasOwn(content[locale], category)
    ? content[locale][category]
    : undefined;
  if (!page) notFound();
  return (
    <>
      <JsonLd
        data={await pageSchema(
          locale,
          `/${category}`,
          page.title,
          page.description,
          category === "about"
            ? "AboutPage"
            : category === "contact"
              ? "ContactPage"
              : "WebPage",
        )}
      />
      <Header locale={locale} />
      <main className={prose}>
        <Breadcrumbs locale={locale} category={category} title={page.title} />
        <div className="mb-6 text-base font-semibold tracking-[0.12em] text-brand-500">
          macertificate.com
        </div>
        <h1>{page.title}</h1>
        <p className="mb-10 leading-relaxed">{page.description}</p>
        {page.sections.map((section, i) => (
          <section key={i} className="mb-9">
            <h2 className="mb-4 font-semibold text-ink">{section.title}</h2>
            {section.text.map((paragraph, index) => (
              <p key={index} className="mb-4">
                {paragraph}
              </p>
            ))}
            {section.items && (
              <ul className="my-5 list-disc space-y-2 ps-6 text-muted">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        {category === "cookie-settings" && <CookieSettings locale={locale} />}
        {category === "contact" && <ContactPanel locale={locale} />}
      </main>
      <Footer locale={locale} />
      <Consent locale={locale} />
    </>
  );
}
