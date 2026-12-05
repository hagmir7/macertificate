import Link from "next/link";
import { defaults, type Locale } from "@/lib/catalog";
import { localePath } from "@/lib/paths";
import { categoryCopy, toolCopy } from "@/lib/seo-content";
import { requestSite } from "@/lib/seo";
import type { Template } from "@/lib/template-schema";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export async function Breadcrumbs({
  locale,
  category,
  title,
}: {
  locale: Locale;
  category: string;
  title?: string;
}) {
  const { origin } = await requestSite();
  const home = { en: "Home", fr: "Accueil", ar: "الرئيسية" }[locale];
  const label = { en: "Breadcrumb", fr: "Fil d’Ariane", ar: "مسار التنقل" }[
    locale
  ];
  const categoryTitle =
    categoryCopy[locale][category]?.title || title || category;
  const parts = [
    { title: home, path: localePath(locale) },
    { title: categoryTitle, path: localePath(locale, `/${category}`) },
  ];
  if (title && categoryCopy[locale][category]) parts.push({ title, path: "" });
  return (
    <>
      <nav aria-label={label} className="py-3 text-base text-muted">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {parts.map((p, i) => (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === parts.length - 1 ? (
                <span aria-current="page">{p.title}</span>
              ) : (
                <Link
                  className="underline-offset-4 hover:underline"
                  href={p.path}
                >
                  {p.title}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: parts.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.title,
            ...(p.path ? { item: `${origin}${p.path}` } : {}),
          })),
        }}
      />
    </>
  );
}

export async function ToolDirectory({
  locale,
  items,
  category,
}: {
  locale: Locale;
  items: Template[];
  category?: string;
}) {
  const { origin } = await requestSite();
  const tools = [
    ...new Map(
      items
        .filter((t) => !category || t.category === category)
        .map((t) => [t.tool, t]),
    ).values(),
  ];
  const title = {
    en: "Choose what you want to create",
    fr: "Choisissez votre création",
    ar: "اختر ما تريد تصميمه",
  }[locale];
  return (
    <section className="mx-auto max-w-[1224px] px-6 py-12 md:px-8">
      <h2 className="mb-6 text-[28px] font-normal">{title}</h2>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <article
            key={t.tool}
            className="rounded-xl border border-line bg-paper p-5"
          >
            <h3 className="mb-3 font-semibold">
              <Link
                className="text-brand-600 underline underline-offset-4"
                href={localePath(locale, `/${t.category}/${t.tool}`)}
              >
                {defaults(locale, t.tool).title}
              </Link>
            </h3>
            <p className="leading-relaxed text-muted">
              {toolCopy(locale, t.tool).description}
            </p>
          </article>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: title,
          itemListElement: tools.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: defaults(locale, t.tool).title,
            url: `${origin}${localePath(locale, `/${t.category}/${t.tool}`)}`,
          })),
        }}
      />
    </section>
  );
}
