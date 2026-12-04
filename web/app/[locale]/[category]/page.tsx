import { localePath } from "@/lib/paths";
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
  return {
    title: `${content[locale][category]?.title || category} — Substudio`,
    description: content[locale][category]?.description,
    alternates: {
      canonical: localePath(locale, `/${category}`),
      languages: Object.fromEntries(
        (["ar", "fr", "en"] as const).map((l) => [
          l,
          localePath(l, `/${category}`),
        ]),
      ),
    },
  };
}
export default async function Category({
  params,
}: {
  params: Promise<{ locale: Locale; category: string }>;
}) {
  const { locale, category } = await params;
  if (["certificates", "planners", "timetables"].includes(category))
    return (
      <Gallery
        items={await getTemplates()}
        locale={locale}
        category={category}
      />
    );
  const page = content[locale][category];
  if (!page) notFound();
  return (
    <>
      <Header locale={locale} />
      <main className={prose}>
        <div className="mb-6 text-base font-semibold tracking-[0.12em] text-brand-500">
          SUBSTUDIO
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
