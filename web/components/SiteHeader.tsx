"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Leaf,
  Menu,
  X,
  Globe,
  FileText,
  CalendarDays,
  LayoutGrid,
  Check,
} from "lucide-react";
import { copy, type Locale } from "@/lib/catalog";
import { localePath, withoutLocale } from "@/lib/paths";
export default function SiteHeader({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const path = withoutLocale(pathname);
  const [open, setOpen] = useState(false);
  const [languages, setLanguages] = useState(false);
  const d = copy[locale];
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setLanguages(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const items = [
    { key: "certificates", icon: FileText },
    { key: "planners", icon: CalendarDays },
    { key: "timetables", icon: LayoutGrid },
  ] as const;
  const about = { en: "About us", fr: "À propos", ar: "عن الموقع" }[locale];
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/95 backdrop-blur-xl print:hidden">
      <div className="relative mx-auto flex h-20 max-w-[1320px] items-center justify-between gap-3 px-5 md:px-8 lg:px-12">
        <Link
          href={localePath(locale)}
          aria-label="macertificate.com"
          className="flex shrink-0 items-center gap-2 text-[18px] font-extrabold tracking-[-0.8px] min-[400px]:text-[21px] lg:text-[23px]"
        >
          <span className="grid size-8 place-items-center rounded-xl bg-brand-500 text-white shadow-sm min-[400px]:size-9">
            <Leaf size={21} />
          </span>
          <span dir="ltr">
            macertificate<span className="text-[#c68f4b]">.com</span>
          </span>
        </Link>
        <nav
          aria-label={
            locale === "ar"
              ? "التنقل الرئيسي"
              : locale === "fr"
                ? "Navigation principale"
                : "Main navigation"
          }
          id="main-navigation"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-2 border-b border-line bg-white p-5 shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          {items.map(({ key, icon: Icon }) => {
            const active = path.startsWith(`/${key}`);
            return (
              <Link
                key={key}
                aria-current={active ? "page" : undefined}
                href={localePath(locale, `/${key}`)}
                className={`flex items-center gap-2 rounded-xl px-3 py-3 text-base font-medium transition-colors lg:py-2.5 ${active ? "bg-[#eaf1e8] text-brand-500" : "text-ink hover:bg-paper"}`}
              >
                <Icon size={18} className="text-brand-500 lg:hidden" />
                {d[key]}
              </Link>
            );
          })}
          <Link
            href={`${localePath(locale)}#faq`}
            className="rounded-xl px-3 py-3 text-base font-medium text-muted transition-colors hover:bg-paper lg:py-2.5"
          >
            {locale === "ar" ? "الأسئلة الشائعة" : "FAQ"}
          </Link>
          <Link
            href={localePath(locale, "/about")}
            className={`rounded-xl px-3 py-3 text-base font-medium transition-colors hover:bg-paper lg:py-2.5 ${path === "/about" ? "bg-[#eaf1e8] text-brand-500" : "text-muted"}`}
          >
            {about}
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <div className="relative">
            <button
              type="button"
              aria-label={
                locale === "ar"
                  ? "اللغة"
                  : locale === "fr"
                    ? "Langue"
                    : "Language"
              }
              aria-expanded={languages}
              aria-controls="language-menu"
              className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-base transition-colors hover:bg-paper"
              onClick={() => setLanguages(!languages)}
            >
              <Globe size={17} />
              <span className="hidden min-[480px]:inline">
                {{ en: "English", fr: "Français", ar: "العربية" }[locale]}
              </span>
              <span className="min-[480px]:hidden">{locale.toUpperCase()}</span>
            </button>
            {languages && (
              <>
                <button
                  aria-label="Close language menu"
                  tabIndex={-1}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setLanguages(false)}
                />
                <div
                  id="language-menu"
                  className="absolute end-0 top-[calc(100%+10px)] z-50 min-w-44 rounded-2xl border border-line bg-white p-2 shadow-xl"
                >
                  {(["en", "fr", "ar"] as const).map((l) => (
                    <a
                      key={l}
                      lang={l}
                      href={
                        localePath(l, path) +
                        (typeof window !== "undefined"
                          ? window.location.search
                          : "")
                      }
                      aria-current={l === locale ? "true" : undefined}
                      className="flex items-center justify-between gap-6 rounded-lg px-3 py-2.5 hover:bg-paper"
                    >
                      <span>
                        {{ en: "English", fr: "Français", ar: "العربية" }[l]}
                      </span>
                      {l === locale && (
                        <Check size={16} className="text-brand-500" />
                      )}
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-xl hover:bg-paper lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
    </header>
  );
}
