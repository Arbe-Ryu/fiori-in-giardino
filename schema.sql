-- Fiori in giardino 조회수·좋아요
-- 원격: npx wrangler d1 execute fiori-engagement --remote --file=./schema.sql
-- 로컬: npm run d1:migrate:local
--
-- 같은 문장을 다시 실행해도 기존 숫자는 지우지 않아요.

CREATE TABLE IF NOT EXISTS article_stats (
  slug TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
  likes INTEGER NOT NULL DEFAULT 0 CHECK (likes >= 0),
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS article_views (
  slug TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (slug, visitor_id)
);

CREATE TABLE IF NOT EXISTS article_likes (
  slug TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (slug, visitor_id)
);
