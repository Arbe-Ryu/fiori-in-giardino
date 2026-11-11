/// <reference types="@cloudflare/workers-types" />

import {
  json,
  originAllowed,
  readArticleStats,
  readDb,
  recordView,
  toggleLike,
  unavailable,
  VISITOR_COOKIE,
  visitorCookie,
  visitorFrom,
  type EngagementEnv,
} from "../../lib/http";
import { isSlug, isVisitorId, readAction, readCookie } from "../../lib/validate";

function oneSlug(value: string | string[] | undefined) {
  if (typeof value !== "string" || !isSlug(value)) return null;
  return value;
}

function knownVisitor(request: Request) {
  const value = readCookie(request.headers.get("Cookie"), VISITOR_COOKIE);
  if (value && isVisitorId(value)) return value;
  return null;
}

export const onRequest: PagesFunction<EngagementEnv, "slug"> = async (context) => {
  const slug = oneSlug(context.params.slug);
  if (!slug) return json({ available: false, error: "bad_slug" }, 400);

  const method = context.request.method;
  if (method !== "GET" && method !== "POST") {
    return new Response(null, {
      status: 405,
      headers: { allow: "GET, POST", "cache-control": "no-store" },
    });
  }

  if (method === "POST" && !originAllowed(context.request)) {
    return json({ available: false, error: "bad_origin" }, 403);
  }

  const db = readDb(context.env);
  if (!db) return unavailable();

  try {
    if (method === "GET") {
      const stats = await readArticleStats(db, slug, knownVisitor(context.request));
      return json({ available: true, slug, ...stats });
    }

    const contentType = context.request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("application/json")) {
      return json({ available: false, error: "bad_type" }, 415);
    }

    const text = await context.request.text();
    if (text.length > 80) return json({ available: false, error: "bad_body" }, 400);

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return json({ available: false, error: "bad_json" }, 400);
    }

    const action = readAction(parsed);
    if (!action) return json({ available: false, error: "bad_action" }, 400);

    const visitor = visitorFrom(context.request);
    const stats = action === "view" ? await recordView(db, slug, visitor.id) : await toggleLike(db, slug, visitor.id);
    const headers = new Headers();
    if (visitor.fresh) headers.set("set-cookie", visitorCookie(visitor.id, context.request));
    return json({ available: true, slug, ...stats }, 200, headers);
  } catch (error) {
    return unavailable(error);
  }
};
