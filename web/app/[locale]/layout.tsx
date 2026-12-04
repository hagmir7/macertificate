import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import localFont from "next/font/local";
import RouteTransition from "@/components/RouteTransition";
import "../../styles/globals.css";
import "../../styles/fonts.css";
import "../../styles/document-fonts.css";
const manrope = localFont({
  src: "../../public/fonts/Manrope-Variable.ttf",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});
export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
};
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!["en", "fr", "ar"].includes(locale)) notFound();
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={locale === "ar" ? undefined : manrope.variable}
    >
      <body className="m-0 bg-white font-sans text-base leading-[normal] text-ink rtl:leading-[1.7]">
        <NextIntlClientProvider locale={locale} messages={{}}>
          <RouteTransition>{children}</RouteTransition>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
