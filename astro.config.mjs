import fs from "node:fs";
import path from "node:path";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import remarkGfm from "remark-gfm";
import { remarkCitations } from "./src/lib/citations.mjs";

function draftArticlePaths() {
  const dir = path.join(process.cwd(), "src/content/articles");
  const paths = new Set();
  if (!fs.existsSync(dir)) return paths;

  for (const file of fs.readdirSync(dir)) {
    if (!/\.(md|mdx)$/.test(file)) continue;
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const fence = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fence) continue;
    if (/^draft:\s*true\s*$/m.test(fence[1])) {
      paths.add(`/articles/${file.replace(/\.(md|mdx)$/, "")}`);
    }
  }

  return paths;
}

const drafts = draftArticlePaths();
const site = (process.env.SITE_URL || "https://fiori-in-giardino.pages.dev").replace(/\/$/, "");

export default defineConfig({
  site,
  trailingSlash: "never",
  markdown: {
    processor: unified({
      // remark-gfm's default treats a single ~ as strikethrough, which breaks
      // Korean ranges such as 1~4cm. Only ~~double tildes~~ should strike.
      gfm: false,
      smartypants: true,
      remarkPlugins: [[remarkGfm, { singleTilde: false }], remarkCitations],
    }),
  },
  integrations: [
    mdx(),
    sitemap({
      filter(page) {
        const pathname = new URL(page).pathname.replace(/\/$/, "") || "/";
        return !drafts.has(pathname);
      },
    }),
  ],
});
