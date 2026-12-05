"use client";
import SiteHeader from "./SiteHeader";
import { localePath } from "@/lib/paths";
import { faqEntries } from "@/lib/faqs";
import {
  documentFonts,
  defaultDocumentFont,
  embedDocumentFont,
  resolveDocumentFont,
} from "@/lib/fonts";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import {
  Search,
  SlidersHorizontal,
  Check,
  Download,
  Printer,
  Image as ImageIcon,
  ArrowLeft,
  ChevronDown,
  X,
  Sparkles,
  FileText,
  CalendarDays,
  LayoutGrid,
  RotateCcw,
} from "lucide-react";
import { copy, defaults, templates, type Locale } from "@/lib/catalog";
import { categoryCopy } from "@/lib/seo-content";
import type { Template } from "@/lib/template-schema";
import Document from "./Document";
import {
  primaryButton,
  secondaryButton,
  thumbnailBackgrounds,
  iconButton,
  wordmark,
  eyebrow,
  mutedEyebrow,
  fieldLabel,
  fieldControl,
  fieldTextarea,
  fieldHint,
} from "./ui";
const heroFont = localFont({
  src: [
    {
      path: "../public/fonts/DMSerifDisplay-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/DMSerifDisplay-Italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
export const Header = SiteHeader;
export function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="border-t border-line bg-paper px-6 py-7 md:px-[max(48px,calc((100vw-1224px)/2))] md:py-[35px]">
      <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center md:gap-6 [&_p]:text-muted">
        <Link href={localePath(locale, ``)} className={wordmark}>
          <span dir="ltr">
            macertificate<span className="text-[#c68f4b]">.com</span>
          </span>
        </Link>
        <p>{copy[locale].trust}</p>
      </div>
      <div className="mt-[25px] flex flex-col items-start justify-between gap-3 border-t border-line pt-[23px] text-[#85907f] md:flex-row md:items-center md:gap-6 [&>div]:flex [&>div]:flex-wrap [&>div]:gap-4 md:[&>div]:gap-[22px] [&_button]:border-0 [&_button]:bg-transparent [&_button]:p-0 [&_button]:text-inherit">
        <span>© {new Date().getFullYear()} macertificate.com</span>
        <div>
          {["about", "contact", "privacy", "terms", "cookies"].map((p) => (
            <Link key={p} href={localePath(locale, `/${p}`)}>
              {
                {
                  en: ["About", "Contact", "Privacy", "Terms", "Cookies"],
                  fr: [
                    "À propos",
                    "Contact",
                    "Confidentialité",
                    "Conditions",
                    "Cookies",
                  ],
                  ar: [
                    "عن الموقع",
                    "اتصل بنا",
                    "الخصوصية",
                    "الشروط",
                    "ملفات الارتباط",
                  ],
                }[locale][
                  ["about", "contact", "privacy", "terms", "cookies"].indexOf(p)
                ]
              }
            </Link>
          ))}
          <Link href={localePath(locale, "/cookie-settings")}>
            {locale === "ar"
              ? "إعدادات الخصوصية"
              : locale === "fr"
                ? "Préférences"
                : "Cookie settings"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
export function Consent({ locale }: { locale: Locale }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(!localStorage.getItem("substudio-consent"));
    const f = () => setShow(true);
    const saved = () => setShow(false);
    window.addEventListener("cookie-settings", f);
    window.addEventListener("privacy-preference-saved", saved);
    return () => {
      window.removeEventListener("cookie-settings", f);
      window.removeEventListener("privacy-preference-saved", saved);
    };
  }, []);
  if (!show) return null;
  return (
    <aside
      className="fixed bottom-[10px] left-1/2 z-20 flex w-[min(700px,calc(100%-32px))] -translate-x-1/2 items-center gap-[18px] rounded-lg border border-[#dce4d6] bg-white px-4 py-[13px] shadow-[0_5px_30px_#243f3520] md:bottom-[18px] print:hidden [&_p]:m-0 [&_p]:leading-[1.5] [&_a]:underline [&_button]:shrink-0 [&_button]:whitespace-nowrap [&_button]:rounded [&_button]:border-0 [&_button]:bg-brand-500 [&_button]:px-[14px] [&_button]:py-[9px] [&_button]:text-white"
      aria-label="Cookie preferences"
    >
      <p>
        {locale === "ar"
          ? "نحفظ تفضيل الخصوصية فقط. الإعلانات والتحليلات غير مفعلة."
          : locale === "fr"
            ? "Nous mémorisons uniquement ce choix. Publicité et analyse désactivées."
            : "We only store this preference. Advertising and analytics are currently disabled."}{" "}
        <Link href={localePath(locale, `/cookies`)}>
          {locale === "ar"
            ? "التفاصيل"
            : locale === "fr"
              ? "En savoir plus"
              : "Learn more"}
        </Link>
      </p>
      <button
        onClick={() => {
          localStorage.setItem("substudio-consent", "essential");
          setShow(false);
        }}
      >
        {locale === "ar" ? "حسنًا" : locale === "fr" ? "Compris" : "Got it"}
      </button>
    </aside>
  );
}
export function Gallery({
  locale,
  category,
  tool,
  items = templates,
  children,
  breadcrumbs,
}: {
  locale: Locale;
  category?: string;
  tool?: string;
  items?: Template[];
  children?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
}) {
  const d = copy[locale];
  const [active, setActive] = useState(category || "all");
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("all");
  const [orientation, setOrientation] = useState("all");
  const [filters, setFilters] = useState(false);
  const list = items.filter(
    (t) =>
      (active === "all" || t.category === active) &&
      (!tool || t.tool === tool) &&
      (style === "all" || t.style === style) &&
      (orientation === "all" || t.page.orientation === orientation) &&
      `${t.name} ${t.tool} ${d[t.category]}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <Header locale={locale} />
      <main>
        {breadcrumbs && (
          <div className="mx-auto max-w-[1224px] px-6 pt-4 md:px-8">
            {breadcrumbs}
          </div>
        )}
        <section className="mx-auto grid min-h-[550px] max-w-[1320px] grid-cols-1 items-center gap-[10px] overflow-hidden px-6 py-10 md:grid-cols-[1fr_1.05fr] md:gap-0 md:px-[30px] md:pt-[76px] md:pb-20 lg:gap-9 lg:px-12">
          <div className="rtl:leading-[1.8] [&>h1]:mt-[25px] [&>h1]:mb-[22px] [&>h1]:text-[49px] [&>h1]:leading-[1.12] [&>h1]:font-normal [&>h1]:tracking-[-1.8px] md:[&>h1]:text-[48px] lg:[&>h1]:text-[clamp(42px,4.5vw,65px)] lg:[&>h1]:tracking-[-2.4px] [&>h1]:rtl:text-[44px] [&>h1]:rtl:tracking-normal md:[&>h1]:rtl:text-[52px] [&_em]:font-normal [&_em]:text-[#6a8268] [&_em]:rtl:not-italic [&>p]:mb-7 [&>p]:max-w-[500px] [&>p]:leading-[1.8] [&>p]:text-muted md:[&>p]:max-w-[430px]">
            <div className={eyebrow}>
              <span /> {d.tag}
            </div>
            <h1
              className={
                category
                  ? "text-[32px]! leading-[1.2]! font-bold! tracking-[-0.025em]! md:text-[40px]! [&_em]:font-bold!"
                  : locale !== "ar"
                    ? `${heroFont.className} tracking-[-0.02em]! [text-wrap:balance]`
                    : undefined
              }
            >
              {category ? categoryCopy[locale][category].title : d.hero}
              <br />
              <em>
                {category
                  ? locale === "ar"
                    ? "بلمستك الخاصة."
                    : locale === "fr"
                      ? "à votre image."
                      : "with a personal touch."
                  : d.accent}
              </em>
            </h1>
            <p>
              {category ? categoryCopy[locale][category].description : d.intro}
            </p>
            <a className={primaryButton} href="#templates">
              {d.browse} <LayoutGrid size={17} />
            </a>
            <div className="mt-6 flex flex-wrap gap-3 text-[#6f786e] lg:gap-5 [&_span]:flex [&_span]:items-center [&_span]:gap-[5px]">
              <span>
                <Check size={14} />
                {d.free}
              </span>
              <span>
                <Check size={14} />
                {locale === "ar"
                  ? "جاهز للطباعة"
                  : locale === "fr"
                    ? "Prêt à imprimer"
                    : "Print-ready"}
              </span>
              <span>
                <Check size={14} />
                العربية · FR · EN
              </span>
            </div>
          </div>
          <div
            className="relative mx-auto -mt-5 -mb-[35px] h-[320px] w-full max-w-[480px] origin-center scale-[0.7] [direction:ltr] min-[400px]:my-0 min-[400px]:scale-[0.85] md:m-0 md:h-[365px] md:max-w-none md:scale-[0.82] lg:scale-100"
            aria-hidden="true"
          >
            <span className="absolute top-0 left-5 h-[360px] w-[400px] rounded-full bg-[#f1f3e9] md:left-[75px]" />
            <div className="absolute top-0 -right-2 z-[3] flex rotate-[5deg] items-center gap-2 rounded-md border border-[#e6e8dc] bg-white px-4 py-[13px] shadow-[0_4px_15px_#35482b05] md:right-[13px]">
              <Sparkles size={17} />
              {locale === "ar"
                ? "للحظات التي تستحق"
                : locale === "fr"
                  ? "Pour les beaux moments"
                  : "For the moments that matter"}
            </div>
            <div className="absolute top-[30px] left-[60px] h-[283px] w-[400px] rotate-[10deg] overflow-hidden border border-[#eeeade] drop-shadow-[0_12px_16px_#34473119] md:left-[100px] [&>[data-document]]:origin-top-left [&>[data-document]]:scale-[0.3565]">
              <Document
                template={templates[1]}
                values={defaults(locale, "excellence")}
                locale={locale}
              />
            </div>
            <div className="absolute top-[75px] left-0 h-[283px] w-[400px] -rotate-[8deg] overflow-hidden border border-[#eeeade] drop-shadow-[0_12px_16px_#34473119] md:left-[34px] [&>[data-document]]:origin-top-left [&>[data-document]]:scale-[0.3565]">
              <Document
                template={templates[0]}
                values={defaults(locale)}
                locale={locale}
              />
            </div>
            <div className="absolute -bottom-[10px] left-[60px] z-[3] flex items-center gap-[9px] rounded-[30px] border border-line bg-white px-[17px] py-[10px] md:left-[120px]">
              <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-[#e8efe5] text-[#4b7457]">
                <Check size={17} />
              </span>
              {locale === "ar"
                ? "صُنع بحب، لك."
                : locale === "fr"
                  ? "Fait avec soin, pour vous."
                  : "Made with care. Made for you."}
            </div>
            <span className="absolute right-7 bottom-1.5 text-[53px] text-[#b79562]">
              ✳
            </span>
          </div>
        </section>
        <section
          className="border-y border-[#edf0e6] bg-[#f7f8f4] px-5 py-[38px] md:px-[30px] md:pt-[55px] md:pb-16 lg:px-[max(48px,calc((100vw-1224px)/2))]"
          id="templates"
        >
          <div className="flex items-center justify-between gap-5 [&_h2]:my-[13px] [&_h2]:font-normal [&_h2]:tracking-[-0.8px] [&_h2]:rtl:tracking-normal [&_h2]:rtl:leading-[1.6] [&_h2]:text-[28px] md:[&_h2]:text-[33px] [&_p]:leading-[1.6] [&_p]:text-muted">
            <div>
              <div className={mutedEyebrow}>
                {locale === "ar"
                  ? "مساحة للإبداع"
                  : locale === "fr"
                    ? "VOTRE PETIT ATELIER"
                    : "YOUR LITTLE CREATIVE CORNER"}
              </div>
              <h2>{tool ? defaults(locale, tool).title : d.gallery}</h2>
              <p>{d.gallerySub}</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-[30px] border border-[#dfe5d7] px-[13px] py-[7px] text-[#71806b]">
              {list.length}{" "}
              {locale === "ar"
                ? "قالبًا"
                : locale === "fr"
                  ? "modèles"
                  : "templates"}
            </span>
          </div>
          <div className="mt-[30px] mb-4 flex flex-wrap items-start justify-between gap-[14px] md:items-stretch">
            <div className="flex flex-wrap gap-1 md:gap-1.5 [&_button]:flex [&_button]:items-center [&_button]:gap-[5px] [&_button]:rounded-[5px] [&_button]:border [&_button]:border-transparent [&_button]:px-1.5 [&_button]:py-2 min-[400px]:[&_button]:p-[9px] md:[&_button]:gap-2 md:[&_button]:p-[10px] lg:[&_button]:px-4 lg:[&_button]:py-3 [&_svg]:w-[13px] md:[&_svg]:w-4">
              {(["all", "certificates", "planners", "timetables"] as const).map(
                (c, i) => (
                  <button
                    className={
                      active === c
                        ? "bg-brand-500 text-white"
                        : "bg-transparent text-[#6f796f] hover:bg-[#e9eee2]"
                    }
                    onClick={() => setActive(c)}
                    key={c}
                  >
                    {
                      [
                        <LayoutGrid key="a" size={16} />,
                        <FileText key="b" size={16} />,
                        <CalendarDays key="c" size={16} />,
                        <LayoutGrid key="d" size={16} />,
                      ][i]
                    }
                    {c === "all" ? d.all : d[c]}
                  </button>
                ),
              )}
            </div>
            <button
              className="flex items-center gap-2 rounded-[5px] border border-[#dce2d6] bg-white p-[9px] text-[#6f796f] md:px-4 md:py-3"
              onClick={() => setFilters(!filters)}
              aria-expanded={filters}
            >
              <SlidersHorizontal size={16} />
              {locale === "ar"
                ? "تصفية"
                : locale === "fr"
                  ? "Filtres"
                  : "Filters"}
            </button>
          </div>
          <div className="mb-7 flex min-h-[46px] flex-wrap items-center gap-[7px] rounded-[5px] border border-[#e0e5d9] bg-white px-[14px] text-[#8d9889] md:flex-nowrap md:gap-3 [&_input]:min-w-[100px] [&_input]:flex-1 [&_input]:border-0 [&_input]:bg-transparent [&_input]:py-[14px] [&_input]:text-ink [&_input]:outline-none! [&_select]:max-w-[140px] [&_select]:border-0 [&_select]:bg-white [&_select]:p-[9px] [&_select]:text-ink md:[&_select]:p-0">
            <Search size={18} />
            <input
              aria-label={d.search}
              placeholder={d.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className={iconButton}
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X size={16} />
              </button>
            )}
            {filters && (
              <>
                <select
                  aria-label="Style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="all">
                    {locale === "ar"
                      ? "كل الأنماط"
                      : locale === "fr"
                        ? "Tous les styles"
                        : "All styles"}
                  </option>
                  {["classic", "modern", "minimal", "botanical"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <select
                  aria-label={d.orientation}
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                >
                  <option value="all">{d.orientation}</option>
                  <option value="landscape">{d.landscape}</option>
                  <option value="portrait">{d.portrait}</option>
                </select>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-x-[15px] gap-y-[25px] md:grid-cols-3 md:gap-x-6 md:gap-y-[27px]">
            {list.map((t) => (
              <Link
                className="template-card group block min-w-0"
                href={localePath(
                  locale,
                  `/${t.category}/${t.tool}?template=${t.slug}`,
                )}
                key={t.slug}
              >
                <div
                  role="img"
                  aria-label={`${defaults(locale, t.tool).title} — ${t.name}`}
                  className={`thumbnail relative flex h-[145px] items-center justify-center overflow-hidden rounded-[7px] border border-[#e6e7de] min-[400px]:h-[175px] md:h-[195px] lg:h-[240px] xl:h-[260px] ${thumbnailBackgrounds[t.style] || thumbnailBackgrounds.classic}`}
                >
                  <div className="relative h-[220px] w-[310px] shrink-0 origin-center scale-[0.48] overflow-hidden shadow-[0_3px_10px_#2e393817] transition-transform duration-250 [direction:ltr] group-hover:scale-50 min-[400px]:scale-[0.6] min-[400px]:group-hover:scale-[0.62] md:scale-[0.73] md:group-hover:scale-[0.77] lg:scale-[0.91] lg:group-hover:scale-[0.96] xl:scale-100 xl:group-hover:scale-[1.04] [&>[data-document]]:origin-top-left [&>[data-document]]:scale-[0.2763]">
                    <Document
                      template={t}
                      values={defaults(locale, t.tool)}
                      locale={locale}
                    />
                  </div>
                  <span className="absolute bottom-[15px] translate-y-[7px] rounded-[5px] bg-[#fffefb] px-[15px] py-[10px] opacity-0 shadow-[0_3px_12px_#263f351c] transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    {d.edit}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 px-0.5 pt-[13px] md:pt-[17px] [&>div]:min-w-0 [&_h3]:mb-2 [&_h3]:break-words [&_h3]:font-semibold [&_p]:m-0 [&_p]:break-words [&_p]:leading-[1.7] [&_p]:text-[#8a9287] [&_p_span]:mx-[5px]">
                  <div>
                    <h3>{t.name}</h3>
                    <p>
                      {defaults(locale, t.tool).title.replace(
                        "Certificate of ",
                        "",
                      )}{" "}
                      <span>·</span> {d.landscape}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-[#eaf0e3] px-1.5 py-1 text-[#58734e] md:px-2 md:py-[5px]">
                    {d.free}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {!list.length && <p className="p-[50px] text-center">{d.empty}</p>}
        </section>
        <section className="mx-auto max-w-[1224px] px-6 py-12 text-center md:px-10 md:py-[70px] [&>div:first-child]:justify-center [&>h2]:my-[13px] [&>h2]:font-normal [&>h2]:tracking-[-0.8px] [&>h2]:rtl:tracking-normal [&>h2]:rtl:leading-[1.6] [&>h2]:text-[29px] md:[&>h2]:text-[33px]">
          <div className={mutedEyebrow}>
            {locale === "ar"
              ? "من الفكرة إلى الورق"
              : locale === "fr"
                ? "DE L’IDÉE AU PAPIER"
                : "FROM A LITTLE IDEA TO REAL PAPER"}
          </div>
          <h2>{d.how}</h2>
          <div className="mt-10 grid grid-cols-1 gap-[30px] md:grid-cols-3 md:gap-[65px] [&_h3]:font-semibold [&_p]:mx-auto [&_p]:max-w-[340px] [&_p]:leading-[1.8] [&_p]:text-muted md:[&_p]:max-w-[270px]">
            {[1, 2, 3].map((n) => (
              <div key={n}>
                <div className="mx-auto mb-3 grid size-[51px] place-items-center rounded-[13px] border border-[#e4eadb] bg-[#f0f4eb] text-[#668160] md:mb-5">
                  {n === 1 ? (
                    <LayoutGrid />
                  ) : n === 2 ? (
                    <Sparkles />
                  ) : (
                    <Printer />
                  )}
                </div>
                <h3>{d[`step${n}` as keyof typeof d]}</h3>
                <p>{d[`desc${n}` as keyof typeof d]}</p>
              </div>
            ))}
          </div>
        </section>
        {children}
        <Faq locale={locale} />
      </main>
      <Footer locale={locale} />
      <Consent locale={locale} />
    </>
  );
}
export function Faq({
  locale,
  entries,
}: {
  locale: Locale;
  entries?: { question: string; answer: string }[];
}) {
  const d = copy[locale];
  return (
    <section
      id="faq"
      className="mx-auto max-w-[780px] scroll-mt-28 px-6 pt-[25px] pb-[45px] md:pb-[65px] [&>h2]:mt-[13px] [&>h2]:mb-[30px] [&>h2]:text-center [&>h2]:text-[27px] [&>h2]:font-normal [&>h2]:tracking-[-0.8px] [&>h2]:rtl:tracking-normal [&>h2]:rtl:leading-[1.6] md:[&>h2]:text-[29px] [&_details]:border-b [&_details]:border-line [&_details]:py-[19px] [&_summary]:flex [&_summary]:cursor-pointer [&_summary]:list-none [&_summary]:items-center [&_summary]:justify-between [&_summary]:gap-3 [&_summary]:font-semibold [&_details_p]:leading-[1.8] [&_details_p]:text-muted"
    >
      <h2>{d.faq}</h2>
      {faqEntries(locale, entries).map((entry, n) => (
        <details key={n}>
          <summary>
            {entry.question}
            <ChevronDown size={18} />
          </summary>
          <p>{entry.answer}</p>
        </details>
      ))}
    </section>
  );
}
export function Editor({
  locale,
  template: t,
  items = templates,
  children,
  faqs,
  breadcrumbs,
}: {
  locale: Locale;
  template: Template;
  items?: Template[];
  children?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
  faqs?: { question: string; answer: string }[];
}) {
  const d = copy[locale];
  const [values, setValues] = useState(defaults(locale, t.tool));
  const [color, setColor] = useState(t.theme.primary);
  const [font, setFont] = useState(defaultDocumentFont(locale, t.type));
  const [transparent, setTransparent] = useState(false);
  const [paper, setPaper] = useState("A4");
  const [orientation, setOrientation] = useState(t.page.orientation as string);
  const [images, setImages] = useState<Record<string, string>>({});
  const [cells, setCells] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [scale, setScale] = useState(0.5);
  const host = useRef<HTMLDivElement>(null);
  const doc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver((entries) =>
      setScale(Math.min(1, (entries[0].contentRect.width - 48) / 1122)),
    );
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const style = document.createElement("style");
    style.media = "print";
    style.textContent = `@page{size:${paper === "Letter" ? "letter" : "A4"} ${orientation};margin:0}.document{width:${orientation === "landscape" ? (paper === "Letter" ? 279.4 : 297) : paper === "Letter" ? 215.9 : 210}mm!important;height:${orientation === "landscape" ? (paper === "Letter" ? 215.9 : 210) : paper === "Letter" ? 279.4 : 297}mm!important}`;
    document.head.appendChild(style);
    return () => style.remove();
  }, [paper, orientation]);
  async function upload(key: string, file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError(
        locale === "ar"
          ? "استخدم PNG أو JPG أو WebP بحجم أقل من 2 ميغابايت."
          : "Use PNG, JPG, or WebP under 2 MB.",
      );
      return;
    }
    const r = new FileReader();
    r.onload = () => setImages((v) => ({ ...v, [key]: r.result as string }));
    r.readAsDataURL(file);
  }
  async function exportFile(kind: string) {
    setBusy(kind);
    setError("");
    try {
      if (kind === "pdf") {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8107/api/v1"}/templates/${t.slug}/pdf`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              locale,
              values,
              color,
              font,
              transparent,
              paper,
              orientation,
              images,
              cells: cells.split("\n"),
            }),
          },
        );
        if (!res.ok) throw Error();
        save(await res.blob(), `${t.slug}.pdf`);
      } else {
        const selectedFont = resolveDocumentFont(font, locale);
        await Promise.all([
          document.fonts.load(`400 32px "${selectedFont.family}"`),
          document.fonts.load(`700 32px "${selectedFont.family}"`),
        ]);
        await document.fonts.ready;
        const { toBlob } = await import("html-to-image");
        const blob = await toBlob(
          doc.current!.firstElementChild as HTMLElement,
          {
            pixelRatio: 2,
            cacheBust: true,
            fontEmbedCSS: await embedDocumentFont(font, locale),
          },
        );
        if (!blob) throw Error();
        save(blob, `${t.slug}.png`);
      }
    } catch {
      setError(d.error);
    } finally {
      setBusy("");
    }
  }
  function save(blob: Blob, name: string) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 10000);
  }
  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto max-w-[1320px] px-[18px] py-[25px] md:px-[25px] md:py-7 lg:px-12">
        {breadcrumbs}
        <Link
          className="inline-flex items-center gap-2 text-muted"
          href={localePath(locale, `/${t.category}`)}
        >
          <ArrowLeft size={16} />
          {d.back}
        </Link>
        <div className="my-7 flex items-center justify-between gap-[25px] [&_h1]:my-[10px] [&_h1]:text-[29px] [&_h1]:font-normal [&_h1]:rtl:leading-[1.6] md:[&_h1]:text-[34px]">
          <div>
            <div className={mutedEyebrow}>{t.name}</div>
            <h1>{defaults(locale, t.tool).title}</h1>
          </div>
          <span className="shrink-0 rounded bg-[#eaf0e3] px-1.5 py-1 text-[#58734e] md:px-2 md:py-[5px]">
            {d.free}
          </span>
        </div>
        <div className="flex flex-col items-start gap-7 md:grid md:grid-cols-[275px_minmax(0,1fr)] lg:grid-cols-[310px_minmax(0,1fr)]">
          <section className="order-2 w-full rounded-lg border border-line bg-white p-[22px] md:order-none">
            <div className="mb-[22px] flex items-center justify-between [&_h2]:m-0 [&_h2]:text-lg">
              <h2>{d.details}</h2>
              <button
                className={iconButton}
                aria-label={d.reset}
                onClick={() => {
                  setValues(defaults(locale, t.tool));
                  setImages({});
                  setColor(t.theme.primary);
                  setCells("");
                  setFont(defaultDocumentFont(locale, t.type));
                  setTransparent(false);
                  setPaper("A4");
                  setOrientation(t.page.orientation);
                }}
              >
                <RotateCcw size={16} />
              </button>
            </div>
            {(t.type === "grid"
              ? ["title"]
              : ["recipient", "title", "subtitle", "message", "issuer", "date"]
            ).map((key) => (
              <label key={key} className={fieldLabel}>
                {d[key as keyof typeof d]}
                {key === "message" ? (
                  <textarea
                    maxLength={240}
                    value={values[key]}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [key]: e.target.value }))
                    }
                    className={fieldTextarea}
                  />
                ) : (
                  <input
                    maxLength={key === "recipient" ? 80 : 120}
                    type={key === "date" ? "date" : "text"}
                    value={values[key]}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [key]: e.target.value }))
                    }
                    className={fieldControl}
                  />
                )}
              </label>
            ))}
            {t.type === "grid" && (
              <label className={fieldLabel}>
                {d.grid}
                <textarea
                  rows={8}
                  value={cells}
                  maxLength={10000}
                  onChange={(e) => setCells(e.target.value)}
                  className={fieldTextarea}
                />
                <small className={fieldHint}>{d.gridHint}</small>
              </label>
            )}
            <div className="my-[25px] border-t border-line" />
            <label className={fieldLabel}>
              {d.color}
              <div className="mt-3 flex items-center gap-[9px] [&_button]:grid [&_button]:size-7 [&_button]:place-items-center [&_button]:rounded-full [&_button]:border-2 [&_button]:border-white [&_button]:text-white [&_button]:outline [&_button]:outline-[#dae1d3] [&_input]:size-[30px] [&_input]:border-0 [&_input]:bg-transparent [&_input]:p-0">
                {[
                  t.theme.primary,
                  "#477565",
                  "#344b62",
                  "#a95e73",
                  "#7c659c",
                  "#b47b36",
                ]
                  .filter((v, i, a) => a.indexOf(v) === i)
                  .map((c) => (
                    <button
                      key={c}
                      aria-label={c}
                      aria-pressed={color === c}
                      style={{ background: c }}
                      onClick={() => setColor(c)}
                    >
                      {color === c && <Check size={15} />}
                    </button>
                  ))}
                <input
                  aria-label={d.color}
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </div>
            </label>
            <label className={fieldLabel}>
              {d.font}
              <select
                value={font}
                onChange={(e) => setFont(e.target.value)}
                className={fieldControl}
              >
                {documentFonts
                  .filter((f) => f.locales.includes(locale))
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
              </select>
            </label>
            <label className="mb-5 flex items-start gap-3 rounded-xl border border-line bg-paper p-3 font-medium">
              <input
                className="mt-1 size-5 shrink-0 accent-brand-500"
                type="checkbox"
                checked={transparent}
                onChange={(e) => setTransparent(e.target.checked)}
              />
              <span>
                {locale === "ar"
                  ? "خلفية شفافة"
                  : locale === "fr"
                    ? "Fond transparent"
                    : "Transparent background"}
                <small className="mt-1 block text-base font-normal text-muted">
                  {locale === "ar"
                    ? "تظهر الشفافية في صورة PNG المحمّلة."
                    : locale === "fr"
                      ? "La transparence est conservée dans le PNG."
                      : "Transparency is preserved in the PNG download."}
                </small>
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={fieldLabel}>
                {d.paper}
                <select
                  value={paper}
                  onChange={(e) => setPaper(e.target.value)}
                  className={fieldControl}
                >
                  <option>A4</option>
                  <option value="Letter">US Letter</option>
                </select>
              </label>
              <label className={fieldLabel}>
                {d.orientation}
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className={fieldControl}
                >
                  <option value="landscape">{d.landscape}</option>
                  <option value="portrait">{d.portrait}</option>
                </select>
              </label>
            </div>
            {["logo", "signature"].map((key) => (
              <label key={key} className={fieldLabel}>
                {d[key as keyof typeof d]}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => upload(key, e.target.files?.[0])}
                  className={`${fieldControl} p-2!`}
                />
                {images[key] && (
                  <button
                    className="mt-2 border-0 bg-transparent text-[#8b544b] underline"
                    onClick={() =>
                      setImages((v) => {
                        const n = { ...v };
                        delete n[key];
                        return n;
                      })
                    }
                  >
                    {locale === "ar"
                      ? "إزالة"
                      : locale === "fr"
                        ? "Supprimer"
                        : "Remove"}
                  </button>
                )}
              </label>
            ))}
          </section>
          <section className="order-1 w-full overflow-hidden rounded-lg border border-line bg-[#f0f2eb] md:sticky md:top-5 md:order-none">
            <div className="flex justify-between gap-3 border-b border-line bg-white p-4 md:px-[22px] md:py-[17px] [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-[7px] [&>span:first-child]:font-semibold [&>span:last-child]:text-muted">
              <span>
                <span className="size-1.5 shrink-0 rounded-full bg-[#6d946a]" />
                {d.preview}
              </span>
              <span>
                {paper} ·{" "}
                {orientation === "landscape" ? d.landscape : d.portrait}
              </span>
            </div>
            <div
              className={`flex min-h-[200px] justify-center overflow-hidden px-6 py-[25px] md:py-[35px] ${transparent ? "bg-[conic-gradient(#e1e5dd_25%,#fff_0_50%,#e1e5dd_0_75%,#fff_0)] bg-size-[20px_20px]" : ""}`}
              ref={host}
            >
              <div
                className="relative shadow-[0_8px_24px_#263f351a]"
                style={{
                  height:
                    1122 *
                    (orientation === "portrait"
                      ? paper === "Letter"
                        ? 279.4 / 215.9
                        : 297 / 210
                      : paper === "Letter"
                        ? 215.9 / 279.4
                        : 210 / 297) *
                    scale,
                  width: 1122 * scale,
                }}
              >
                <div
                  className="preview-scaled absolute top-0 left-0 origin-top-left [direction:ltr]"
                  ref={doc}
                  style={{ transform: `scale(${scale})` }}
                >
                  <Document
                    template={t}
                    values={values}
                    locale={locale}
                    color={color}
                    font={font}
                    transparent={transparent}
                    paper={paper}
                    orientation={orientation}
                    images={images}
                    cells={cells.split("\n")}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-[7px] bg-white px-[10px] py-4 md:gap-[10px] md:px-[18px] md:py-5 [&_button]:px-3 [&_button]:py-[11px] md:[&_button]:px-4 md:[&_button]:py-[13px]">
              <button
                className={primaryButton}
                disabled={!!busy}
                onClick={() => exportFile("pdf")}
              >
                <Download size={17} />
                {busy === "pdf" ? d.loading : d.download}
              </button>
              <button
                className={secondaryButton}
                disabled={!!busy}
                onClick={() => exportFile("png")}
              >
                <ImageIcon size={17} />
                {busy === "png" ? d.loading : d.png}
              </button>
              <button
                className={secondaryButton}
                onClick={() => window.print()}
              >
                <Printer size={17} />
                {d.print}
              </button>
            </div>
            <p className="m-0 bg-white px-[15px] pb-[18px] text-center leading-[1.8] text-muted">
              {d.trust} ·{" "}
              {locale === "ar"
                ? "صورك تبقى في المتصفح حتى طلب PDF."
                : locale === "fr"
                  ? "Vos images restent dans le navigateur jusqu’à l’export PDF."
                  : "Images stay in your browser until you request a PDF."}
            </p>
            {error && (
              <p
                role="alert"
                className="m-0 bg-[#ffefed] p-[18px] text-[#923f3f]"
              >
                {error}
              </p>
            )}
          </section>
        </div>
        <section className="py-10 [&>h2]:my-[13px] [&>h2]:text-[27px] [&>h2]:font-normal [&>h2]:tracking-[-0.8px] [&>h2]:rtl:tracking-normal [&>h2]:rtl:leading-[1.6] md:[&>h2]:text-[33px]">
          <h2>{d.choose}</h2>
          <div className="mt-[23px] flex flex-wrap gap-[14px] [&_a]:flex [&_a]:items-center [&_a]:gap-[9px] [&_a]:rounded-md [&_a]:border [&_a]:px-[18px] [&_a]:py-[14px] [&_span]:size-3 [&_span]:rounded-full">
            {items
              .filter((x) => x.tool === t.tool)
              .map((x) => (
                <Link
                  className={
                    x.slug === t.slug
                      ? "border-brand-500 bg-[#f1f5ed]"
                      : "border-line"
                  }
                  key={x.slug}
                  href={localePath(
                    locale,
                    `/${x.category}/${x.tool}?template=${x.slug}`,
                  )}
                >
                  <span style={{ background: x.theme.primary }} />
                  {x.name}
                </Link>
              ))}
          </div>
        </section>
        {children}
        <Faq locale={locale} entries={faqs} />
      </main>
      <Footer locale={locale} />
      <Consent locale={locale} />
    </>
  );
}
