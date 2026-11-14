import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import remarkSmartypants from "remark-smartypants";
import { unified } from "unified";
import { remarkCitations } from "./citations.mjs";

export type Source = {
  title: string;
  url?: string;
  note?: string;
};

function sourceKey(source: Source) {
  return (source.url ?? source.title).trim().replace(/\/$/, "");
}

/** Append brand sources after the article list, reusing a number when the URL is already there. */
export function mergeSources(base: Source[], extra: Source[]) {
  const sources = [...base];
  const citationMap: number[] = [];

  for (const source of extra) {
    const key = sourceKey(source);
    const existing = sources.findIndex((item) => sourceKey(item) === key);
    if (existing >= 0) {
      citationMap.push(existing + 1);
    } else {
      sources.push(source);
      citationMap.push(sources.length);
    }
  }

  return { sources, citationMap };
}

/** Rewrite [n] markers so they point at the merged source list. */
export function remapCitations(markdown: string, citationMap: number[]) {
  return markdown.replace(/\[(\d+)\]/g, (match, raw: string) => {
    const next = citationMap[Number(raw) - 1];
    if (!next) throw new Error(`출처 번호 [${raw}]에 해당하는 문헌이 없어요.`);
    return `[${next}]`;
  });
}

/** Same markdown path as articles: single tildes stay text, [n] becomes a source link. */
export async function renderBrandMarkdown(markdown: string) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm, { singleTilde: false })
    .use(remarkSmartypants)
    .use(remarkCitations)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(markdown);
  return String(file);
}
