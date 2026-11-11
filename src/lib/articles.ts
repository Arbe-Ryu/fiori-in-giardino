import { getCollection, type CollectionEntry } from "astro:content";
import { showDrafts } from "../config";

export type Article = CollectionEntry<"articles">;

export function articlePath(id: string) {
  return `/articles/${id}`;
}

export async function publishedArticles() {
  const all = await getCollection("articles");
  return all
    .filter((article) => showDrafts || !article.data.draft)
    .sort((a, b) => {
      const byDate = b.data.date.getTime() - a.data.date.getTime();
      if (byDate !== 0) return byDate;
      return a.id.localeCompare(b.id);
    });
}

export async function getArticle(id: string) {
  const all = await publishedArticles();
  return all.find((article) => article.id === id);
}

export async function articlesInMenu(slug: string) {
  const all = await publishedArticles();
  return all.filter((article) => article.data.menu === slug);
}

export async function relatedArticles(article: Article, limit = 3) {
  const all = await publishedArticles();
  return all.filter((item) => item.data.menu === article.data.menu && item.id !== article.id).slice(0, limit);
}
