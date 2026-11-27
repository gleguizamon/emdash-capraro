// Table of contents of a generic page: the headings (h2, h3) of its Portable Text content.
// withHeadingIds() gives every heading a clean anchor id (the slug of its text, with -2, -3 only when two
// headings of the page share it) and stores it as `anchorId`; the heading renderer uses that id and
// tocItems() reads the same one, so index and headings always agree.
import type { PortableTextBlock } from "emdash";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/** A page gets an index only when it has at least this many headings */
export const TOC_MIN_ITEMS = 4;

/** ids already used by the layout (skip link target) */
const RESERVED = ["contenido"];

export const slugify = (text: string) => {
  const full = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  // Long headings are cut at a word boundary, never in the middle of a word
  let slug = full;
  if (full.length > 60) {
    slug = full.slice(0, 60);
    if (full[60] !== "-") slug = slug.slice(0, Math.max(slug.lastIndexOf("-"), 1));
  }
  return slug.replace(/-+$/, "") || "seccion";
};

/** Plain text of a Portable Text block */
export const blockText = (node: { children?: { text?: string }[] }) =>
  (node.children ?? []).map((child) => child.text ?? "").join("").trim();

type HeadingNode = { _key?: string; style?: string; children?: { text?: string }[]; anchorId?: string };

const isHeading = (n: HeadingNode) => (n.style === "h2" || n.style === "h3") && blockText(n) !== "";

/** Copy of the content where every heading carries its unique `anchorId` */
export function withHeadingIds(content: PortableTextBlock[] | null | undefined): PortableTextBlock[] {
  const used = new Set(RESERVED);
  const unique = (text: string) => {
    const base = slugify(text);
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  };
  return (content ?? []).map((node) => {
    const n = node as HeadingNode;
    return isHeading(n) ? ({ ...node, anchorId: unique(blockText(n)) } as PortableTextBlock) : node;
  });
}

/** Index entries of content already processed by withHeadingIds() */
export function tocItems(content: PortableTextBlock[]): TocItem[] {
  const items: TocItem[] = [];
  for (const node of content) {
    const n = node as HeadingNode;
    if (isHeading(n) && n.anchorId) items.push({ id: n.anchorId, text: blockText(n), level: n.style === "h2" ? 2 : 3 });
  }
  return items;
}
