import type { Template } from "@/lib/template-schema";
import type { Locale } from "@/lib/catalog";
import fit from "../../shared/text-fit.json";
import { resolveDocumentFont, defaultDocumentFont } from "@/lib/fonts";
function fittedSize(key: string, size: number, value: string) {
  const rule = (fit as Record<string, { limit: number; minimum: number }>)[key];
  return rule
    ? Math.max(
        rule.minimum,
        size * Math.min(1, rule.limit / Math.max(1, Array.from(value).length)),
      )
    : size;
}
export default function Document({
  template: t,
  values,
  locale = "en",
  color,
  font,
  transparent = false,
  paper = "A4",
  orientation,
  images = {},
  cells = [],
}: {
  template: Template;
  values: Record<string, string>;
  locale?: Locale;
  color?: string;
  font?: string;
  transparent?: boolean;
  paper?: string;
  orientation?: string;
  images?: Record<string, string>;
  cells?: string[];
}) {
  const portrait = (orientation || t.page.orientation) === "portrait";
  const w = paper === "Letter" ? 279.4 : 297;
  const h = paper === "Letter" ? 215.9 : 210;
  const selectedFont = resolveDocumentFont(
    font || defaultDocumentFont(locale, t.type),
    locale,
  );
  const frames: Record<string, string> = {
    classic:
      'inset-8 border-2 after:absolute after:inset-2 after:border after:border-[var(--accent)] after:opacity-55 after:content-[""]',
    modern: "inset-10 border",
    minimal: "inset-[45px] border-t-[5px] border-b",
    botanical: "inset-[35px] border",
  };
  const corners: Record<string, string> = {
    classic: "size-[73px] border-[5px] border-double",
    modern: "size-[130px] border-2 border-double",
    minimal: "hidden",
    botanical:
      "size-[130px] rounded-[80%_0_80%_0] border-[10px] border-double opacity-40",
  };
  return (
    <div
      className={`document relative overflow-hidden [direction:ltr] rtl:[direction:rtl] print:[print-color-adjust:exact] ${transparent ? "bg-transparent" : "bg-[#fffefb]"}`}
      data-document
      data-font={selectedFont.id}
      dir={locale === "ar" ? "rtl" : "ltr"}
      style={
        {
          width: 1122,
          height: 1122 * (portrait ? w / h : h / w),
          color: t.theme.text,
          "--accent": color || t.theme.primary,
          fontFamily: `"${selectedFont.family}"`,
        } as React.CSSProperties
      }
    >
      {t.style === "modern" && (
        <div className="absolute top-0 left-0 h-full w-[22px] bg-[var(--accent)]" />
      )}
      <div
        className={`absolute border-[var(--accent)] ${frames[t.style] || frames.classic}`}
      />
      <div
        className={`absolute top-[23px] left-[23px] border-[var(--accent)] border-r-0! border-b-0! ${corners[t.style] || corners.classic}`}
      />
      <div
        className={`absolute right-[23px] bottom-[23px] border-[var(--accent)] border-t-0! border-l-0! ${corners[t.style] || corners.classic}`}
      />
      {t.type === "free" ? (
        <>
          <span className="absolute top-[50px] left-[calc(50%-25px)] text-[48px] text-[var(--accent)]">
            ✧
          </span>
          {t.fields.map((f) => (
            <div
              key={f.key}
              className={`field-${f.key} absolute whitespace-pre-wrap [overflow-wrap:anywhere] rtl:[direction:rtl] ${f.key === "subtitle" && locale !== "ar" ? "tracking-[5px]" : ""} ${f.key === "message" ? "leading-[1.8]" : "leading-[1.35]"}`}
              style={{
                left: `${(f.x / 297) * 100}%`,
                top: `${(f.y / 210) * 100}%`,
                width: `${(f.w / 297) * 100}%`,
                fontSize: fittedSize(f.key, f.size, values[f.key] || "") * 3.1,
                fontWeight: f.weight,
                textAlign: f.align,
                color: f.color === "primary" ? "var(--accent)" : undefined,
              }}
            >
              {values[f.key]}
            </div>
          ))}
          <div className="absolute top-[70%] left-[16%] w-[22%] border-t border-[var(--accent)] opacity-60" />
          <div className="absolute top-[70%] right-[16%] w-[22%] border-t border-[var(--accent)] opacity-60" />
          <div
            className={`absolute bottom-[52px] left-[calc(50%-34px)] grid size-[68px] place-items-center rounded-full border-[4px] border-double border-[var(--accent)] text-[30px] text-[var(--accent)] ${t.style === "minimal" ? "border-0!" : ""}`}
          >
            ✦
          </div>
        </>
      ) : (
        <>
          <h2 className="absolute top-[55px] w-full text-center text-[39px] font-normal text-[var(--accent)]">
            {values.title}
          </h2>
          <table className="planner-table absolute top-[155px] left-[65px] h-[calc(100%-230px)] w-[calc(100%-130px)] table-fixed border-collapse [&_td]:border [&_td]:border-[#b5c3b6] [&_td]:p-[9px] [&_td]:align-top [&_td]:text-[16px] [&_td]:[overflow-wrap:anywhere] [&_tr:first-child]:h-[45px] [&_tr:first-child]:bg-[#edf2e8] [&_tr:first-child]:font-bold [&_tr:first-child]:text-[var(--accent)]">
            <tbody>
              {Array.from({ length: t.grid!.rows }, (_, r) => (
                <tr key={r}>
                  {Array.from({ length: t.grid!.columns }, (_, c) => (
                    <td key={c}>
                      {r === 0
                        ? (locale === "ar"
                            ? [
                                "الاثنين",
                                "الثلاثاء",
                                "الأربعاء",
                                "الخميس",
                                "الجمعة",
                                "السبت",
                                "الأحد",
                              ]
                            : locale === "fr"
                              ? [
                                  "Lundi",
                                  "Mardi",
                                  "Mercredi",
                                  "Jeudi",
                                  "Vendredi",
                                  "Samedi",
                                  "Dimanche",
                                ]
                              : [
                                  "Monday",
                                  "Tuesday",
                                  "Wednesday",
                                  "Thursday",
                                  "Friday",
                                  "Saturday",
                                  "Sunday",
                                ])[c]
                        : cells[(r - 1) * t.grid!.columns + c] || ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {images.logo && (
        <img
          alt=""
          src={images.logo}
          className="absolute top-[42px] left-20 h-[75px] w-[110px] object-contain"
        />
      )}
      {images.signature && (
        <img
          alt=""
          src={images.signature}
          className="absolute top-[61%] left-[21%] h-[75px] w-[135px] object-contain"
        />
      )}
    </div>
  );
}
