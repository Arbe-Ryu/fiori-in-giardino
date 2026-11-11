/// <reference types="@cloudflare/workers-types" />

import { json, readDb, unavailable, type EngagementEnv } from "../../lib/http";
import { parseSlugs } from "../../lib/validate";

export const onRequest: PagesFunction<EngagementEnv> = async (context) => {
  if (context.request.method !== "GET") {
    return new Response(null, { status: 405, headers: { allow: "GET", "cache-control": "no-store" } });
  }

  const db = readDb(context.env);
  if (!db) return unavailable();

  const slugs = parseSlugs(new URL(context.request.url).searchParams.get("slugs"));
  if (slugs.length === 0) return json({ available: true, stats: {} });

  try {
    const placeholders = slugs.map(() => "?").join(", ");
    const result = await db
      .prepare(`SELECT slug, views, likes FROM article_stats WHERE slug IN (${placeholders})`)
      .bind(...slugs)
      .all<{ slug: string; views: number; likes: number }>();

    const stats: Record<string, { views: number; likes: number }> = {};
    for (const slug of slugs) stats[slug] = { views: 0, likes: 0 };
    for (const row of result.results) {
      stats[row.slug] = { views: row.views, likes: row.likes };
    }
    return json({ available: true, stats });
  } catch (error) {
    return unavailable(error);
  }
};
