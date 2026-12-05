import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  homeCopy,
  categoryCopy,
  toolCopy,
  categories,
} from "@/lib/seo-content";
import { locales, type Locale } from "@/lib/catalog";
import { content } from "@/lib/pages";
import { getTemplates } from "@/lib/api";

export const runtime = "nodejs";
const font = readFile(join(process.cwd(), "public/fonts/Tajawal-Bold.ttf"));

// The Satori version bundled with Next.js shapes Arabic letters but does not
// reorder words reliably. Explicit rows keep Arabic reading order and wrapping.
function ArabicText({ text, size }: { text: string; size: number }) {
  const lines: string[][] = [[]];
  for (const word of text.split(/\s+/)) {
    const line = lines[lines.length - 1];
    if ([...line, word].join(" ").length > 26 && line.length)
      lines.push([word]);
    else line.push(word);
  }
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        gap: 8,
      }}
    >
      {lines.map((words, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "flex-end",
            fontSize: size,
            lineHeight: 1.4,
          }}
        >
          {[...words].reverse().join(" ")}
        </div>
      ))}
    </div>
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale = (searchParams.get("locale") || "en") as Locale;
  if (!locales.includes(locale))
    return new Response("Not found", { status: 404 });
  const path = searchParams.get("path") || "/";
  let text;
  if (path === "/") text = homeCopy[locale];
  else {
    const parts = path.split("/");
    if (parts.length === 2 && categories.some((c) => c === parts[1]))
      text = categoryCopy[locale][parts[1]];
    else if (parts.length === 2 && Object.hasOwn(content[locale], parts[1]))
      text = content[locale][parts[1]];
    else if (
      parts.length === 3 &&
      (await getTemplates()).some(
        (t) => t.category === parts[1] && t.tool === parts[2],
      )
    )
      text = toolCopy(locale, parts[2]);
  }
  if (!text) return new Response("Not found", { status: 404 });
  const subtitle = {
    en: "Create freely. Print beautifully.",
    fr: "Créez librement. Imprimez simplement.",
    ar: "صمّم بحرية واطبع بإبداع",
  }[locale];
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        background: "#f7f8f1",
        color: "#293d30",
        padding: "58px 68px",
        fontFamily: "Tajawal",
        border: "18px solid #4e714b",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", fontSize: 38 }}>macertificate.com</div>
        <div style={{ display: "flex", fontSize: 24, color: "#6b7f65" }}>
          AR · FR · EN
        </div>
      </div>
      {locale === "ar" ? (
        <ArabicText text={text.title} size={68} />
      ) : (
        <div style={{ display: "flex", fontSize: 65, lineHeight: 1.3 }}>
          {text.title}
        </div>
      )}
      <div style={{ display: "flex", fontSize: 31, color: "#58734e" }}>
        {locale === "ar" ? <ArabicText text={subtitle} size={31} /> : subtitle}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Tajawal", data: await font, weight: 700, style: "normal" },
      ],
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
