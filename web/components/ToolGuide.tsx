import { guidance } from "@/lib/guidance";
import { defaults, type Locale } from "@/lib/catalog";
import { prose } from "./ui";
export default function ToolGuide({
  locale,
  tool,
  paragraphs,
}: {
  locale: Locale;
  tool: string;
  paragraphs?: string[];
}) {
  return (
    <article className={prose}>
      <h2>{defaults(locale, tool).title}</h2>
      {(paragraphs?.length ? paragraphs : guidance(locale, tool)).map(
        (p, i) => (
          <p key={i}>{p}</p>
        ),
      )}
    </article>
  );
}
