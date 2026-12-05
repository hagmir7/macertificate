import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import localFont from "next/font/local";
import RouteTransition from "@/components/RouteTransition";
import { JsonLd } from "@/components/Seo";
import { requestSite } from "@/lib/seo";
import "../../styles/globals.css";
import "../../styles/fonts.css";
import "../../styles/document-fonts.css";
const manrope = localFont({
  src: "../../public/fonts/Manrope-Variable.ttf",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});
export async function generateMetadata() {
  const { origin } = await requestSite();
  return { metadataBase: new URL(origin) };
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!["en", "fr", "ar"].includes(locale)) notFound();
  const { origin } = await requestSite();
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={locale === "ar" ? undefined : manrope.variable}
    >
      <body className="m-0 bg-white font-sans text-base leading-[normal] text-ink rtl:leading-[1.7]">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${origin}/#organization`,
                name: "macertificate.com",
                url: origin,
                logo: `${origin}/icon.svg`,
              },
              {
                "@type": "WebSite",
                "@id": `${origin}/#website`,
                name: "macertificate.com",
                url: origin,
                inLanguage: ["en", "fr", "ar"],
                publisher: { "@id": `${origin}/#organization` },
              },
            ],
          }}
        />
        <NextIntlClientProvider locale={locale} messages={{}}>
          <RouteTransition>{children}</RouteTransition>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
