import { parseBlocks } from "@/lib/utils/content";

/** Renders article text as real elements (no raw HTML), so admin-entered content can never inject markup. */
export function ArticleBody({ content }: { content: string }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed text-charcoal/90">
      {parseBlocks(content).map((b, i) => {
        if (b.type === "h2") return <h2 key={i} className="pt-4 text-2xl font-semibold text-navy">{b.text}</h2>;
        if (b.type === "h3") return <h3 key={i} className="pt-2 text-xl font-semibold text-navy">{b.text}</h3>;
        if (b.type === "ul") return <ul key={i} className="list-disc space-y-2 pl-6">{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}
