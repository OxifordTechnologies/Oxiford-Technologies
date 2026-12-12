import type { ProjectStatus } from "@/data/projects";

/** Maps the database's project_status value to the label shown to visitors. */
export function projectStatusLabel(status: string): ProjectStatus {
  switch (status) {
    case "demo": return "Product Demo";
    case "live": return "Live Product";
    case "client_work": return "Client Project";
    default: return "Concept Project"; // 'concept' and anything unexpected: the safest, most honest label
  }
}

/** Only images we can optimise: local files, or files in this project's Supabase storage. */
export function isAllowedImage(url?: string | null): url is string {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return Boolean(base) && new URL(url).hostname === new URL(base as string).hostname;
  } catch {
    return false;
  }
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
}

export type Block = { type: "h2" | "h3" | "p"; text: string } | { type: "ul"; items: string[] };

/** Minimal, safe article format: "## Heading", "### Subheading", "- list item", blank line between paragraphs. */
export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    if (list.length) blocks.push({ type: "ul", items: list });
    para = []; list = [];
  };
  for (const raw of source.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("### ")) { flush(); blocks.push({ type: "h3", text: line.slice(4).trim() }); }
    else if (line.startsWith("## ")) { flush(); blocks.push({ type: "h2", text: line.slice(3).trim() }); }
    else if (/^[-*]\s+/.test(line)) { if (para.length) flush(); list.push(line.replace(/^[-*]\s+/, "")); }
    else { if (list.length) flush(); para.push(line); }
  }
  flush();
  return blocks;
}
