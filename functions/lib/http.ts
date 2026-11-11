/// <reference types="@cloudflare/workers-types" />

import { isVisitorId, readCookie } from "./validate";

export const VISITOR_COOKIE = "fiori_vid";

export interface EngagementEnv {
  DB?: D1Database;
}

export function readDb(env: EngagementEnv): D1Database | null {
  const db = env.DB;
  if (!db || typeof db.prepare !== "function") return null;
  return db;
}

export function json(data: unknown, status = 200, extra?: HeadersInit) {
  const headers = new Headers(extra);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(data), { status, headers });
}

export function unavailable(error?: unknown) {
  if (error) {
    const message = error instanceof Error ? error.message : "unknown";
    console.log(JSON.stringify({ level: "error", event: "engagement_failed", message }));
  }
  return json({ available: false });
}

export function originAllowed(request: Request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function visitorFrom(request: Request) {
  const current = readCookie(request.headers.get("Cookie"), VISITOR_COOKIE);
  if (current && isVisitorId(current)) return { id: current, fresh: false };
  return { id: crypto.randomUUID(), fresh: true };
}

export function visitorCookie(id: string, request: Request) {
  const secure = new URL(request.url).protocol === "https:";
  const parts = [
    `${VISITOR_COOKIE}=${id}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=34560000",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export interface ArticleStats {
  views: number;
  likes: number;
  liked: boolean;
}

export async function readArticleStats(db: D1Database, slug: string, visitorId: string | null): Promise<ArticleStats> {
  const row = await db
    .prepare("SELECT views, likes FROM article_stats WHERE slug = ?")
    .bind(slug)
    .first<{ views: number; likes: number }>();

  let liked = false;
  if (visitorId) {
    const like = await db
      .prepare("SELECT 1 AS ok FROM article_likes WHERE slug = ? AND visitor_id = ?")
      .bind(slug, visitorId)
      .first();
    liked = Boolean(like);
  }

  return {
    views: row?.views ?? 0,
    likes: row?.likes ?? 0,
    liked,
  };
}

export async function recordView(db: D1Database, slug: string, visitorId: string) {
  const now = Math.floor(Date.now() / 1000);
  const inserted = await db
    .prepare(
      "INSERT INTO article_views (slug, visitor_id, created_at) VALUES (?, ?, ?) ON CONFLICT(slug, visitor_id) DO NOTHING",
    )
    .bind(slug, visitorId, now)
    .run();

  const counted = (inserted.meta.changes ?? 0) > 0;
  if (counted) {
    await db
      .prepare(
        `INSERT INTO article_stats (slug, views, likes, updated_at) VALUES (?, 1, 0, ?)
         ON CONFLICT(slug) DO UPDATE SET views = views + 1, updated_at = excluded.updated_at`,
      )
      .bind(slug, now)
      .run();
  }

  console.log(JSON.stringify({ level: "info", event: "view", slug, counted }));
  return readArticleStats(db, slug, visitorId);
}

export async function toggleLike(db: D1Database, slug: string, visitorId: string) {
  const now = Math.floor(Date.now() / 1000);
  const existing = await db
    .prepare("SELECT 1 AS ok FROM article_likes WHERE slug = ? AND visitor_id = ?")
    .bind(slug, visitorId)
    .first();

  if (existing) {
    await db.batch([
      db.prepare("DELETE FROM article_likes WHERE slug = ? AND visitor_id = ?").bind(slug, visitorId),
      db
        .prepare("UPDATE article_stats SET likes = MAX(likes - 1, 0), updated_at = ? WHERE slug = ?")
        .bind(now, slug),
    ]);
  } else {
    await db.batch([
      db.prepare("INSERT INTO article_likes (slug, visitor_id, created_at) VALUES (?, ?, ?)").bind(slug, visitorId, now),
      db
        .prepare(
          `INSERT INTO article_stats (slug, views, likes, updated_at) VALUES (?, 0, 1, ?)
           ON CONFLICT(slug) DO UPDATE SET likes = likes + 1, updated_at = excluded.updated_at`,
        )
        .bind(slug, now),
    ]);
  }

  const stats = await readArticleStats(db, slug, visitorId);
  console.log(JSON.stringify({ level: "info", event: "like", slug, liked: stats.liked }));
  return stats;
}
