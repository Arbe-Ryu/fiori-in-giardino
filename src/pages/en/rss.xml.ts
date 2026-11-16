import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { site } from "../../config";
import { articlePath, publishedArticles } from "../../lib/articles";
import { copy, menuText } from "../../lib/i18n";
import { menuBySlug } from "../../lib/menus";

export async function GET(context: APIContext) {
  if (!context.site) throw new Error("site 주소가 없어요. SITE_URL을 확인하세요.");

  const articles = (await publishedArticles("en")).filter((article) => !article.data.draft);

  return rss({
    title: site.name,
    description: copy.en.description,
    site: context.site,
    trailingSlash: false,
    customData: "<language>en</language>",
    items: articles.map((article) => {
      const menu = menuBySlug(article.data.menu);
      const text = menuText(menu, "en");
      return {
        title: article.data.title,
        pubDate: article.data.date,
        description: article.data.summary,
        link: articlePath(article.id, "en"),
        categories: [menu.name, text.topic],
        author: article.data.author,
      };
    }),
  });
}
