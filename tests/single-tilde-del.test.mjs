import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const editions = [
  {
    articlesDir: path.join(process.cwd(), "dist/articles"),
    sourceDir: path.join(process.cwd(), "src/content/articles"),
  },
  {
    articlesDir: path.join(process.cwd(), "dist/en/articles"),
    sourceDir: path.join(process.cwd(), "src/content/articles-en"),
  },
];

function htmlFiles(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) htmlFiles(file, found);
    else if (name.endsWith(".html")) found.push(file);
  }
  return found;
}

function markdownBody(sourceDir, slug) {
  for (const ext of [".md", ".mdx"]) {
    const file = path.join(sourceDir, `${slug}${ext}`);
    if (!existsSync(file)) continue;
    return readFileSync(file, "utf8").replace(/^---\r?\n[\s\S]*?\r?\n---/, "");
  }
  return "";
}

test("built articles do not strikethrough single tildes", () => {
  for (const edition of editions) {
    assert.ok(existsSync(edition.articlesDir), `${edition.articlesDir} is missing. Run npm run build before npm test.`);
  }
  const files = editions.flatMap((edition) =>
    htmlFiles(edition.articlesDir).map((file) => ({ file, sourceDir: edition.sourceDir })),
  );
  assert.ok(files.length > 0, "no built article HTML");

  for (const { file, sourceDir } of files) {
    const html = readFileSync(file, "utf8");
    const slug = path.basename(path.dirname(file));
    const body = markdownBody(sourceDir, slug);
    const dels = [...html.matchAll(/<del\b[^>]*>[\s\S]*?<\/del>/gi)].map((match) => match[0]);
    const usesDoubleTilde = body.includes("~~");

    if (!usesDoubleTilde) {
      assert.deepEqual(
        dels,
        [],
        `${file} contains <del> from a single tilde:\n${dels.join("\n")}`,
      );
    }

    if (/(?<!~)~(?!~)/.test(body)) {
      assert.match(html, /~/, `${file} dropped the ~ character`);
    }
  }
});
