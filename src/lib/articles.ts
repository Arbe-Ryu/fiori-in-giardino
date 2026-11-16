import { getCollection, type CollectionEntry } from "astro:content";
import { showDrafts } from "../config";
import type { Locale } from "./i18n";

export type Article = CollectionEntry<"articles"> | CollectionEntry<"articlesEn">;

export function articlePath(id: string, locale: Locale = "ko") {
  return locale === "en" ? `/en/articles/${id}` : `/articles/${id}`;
}

export async function publishedArticles(locale: Locale = "ko") {
  const all =
    locale === "en" ? await getCollection("articlesEn") : await getCollection("articles");
  return all
    .filter((article) => showDrafts || !article.data.draft)
    .sort((a, b) => {
      const byDate = b.data.date.getTime() - a.data.date.getTime();
      if (byDate !== 0) return byDate;
      return a.id.localeCompare(b.id);
    });
}

export async function getArticle(id: string, locale: Locale = "ko") {
  const all = await publishedArticles(locale);
  return all.find((article) => article.id === id);
}

export async function articlesInMenu(slug: string, locale: Locale = "ko") {
  const all = await publishedArticles(locale);
  return all.filter((article) => article.data.menu === slug);
}

export async function relatedArticles(article: Article, limit = 3, locale: Locale = "ko") {
  const all = await publishedArticles(locale);
  return all.filter((item) => item.data.menu === article.data.menu && item.id !== article.id).slice(0, limit);
}
