import { localePath, languageAlternates } from "@/lib/paths";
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
  return {
    title: {
      en: "Substudio — A little creativity, beautifully printed",
      fr: "Substudio — Vos idées prennent forme",
      ar: "سَب ستوديو — قوالب جميلة جاهزة للطباعة",
    }[locale],
    description: {
      en: "Free certificates, planners, and timetables. Personalize a template and download your printable PDF. No account required.",
      fr: "Créez gratuitement vos certificats, plannings et emplois du temps en PDF, sans compte.",
      ar: "أنشئ شهادات ومخططات وجداول مجانية وحمّلها بصيغة PDF دون حساب.",
    }[locale],
    alternates: {
      canonical: localePath(locale, ``),
      languages: languageAlternates(),
    },
  };
}
export default async function Home({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  return <Gallery items={await getTemplates()} locale={locale} />;
}
