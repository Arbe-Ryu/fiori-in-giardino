const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VISITOR = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isSlug(value: string) {
  return value.length > 0 && value.length <= 80 && SLUG.test(value);
}

export function isVisitorId(value: string) {
  return VISITOR.test(value);
}

export function readAction(value: unknown): "view" | "like" | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const action = record.action;
  if (action === "view" || action === "like") return action;
  return null;
}

export function readCookie(header: string | null, name: string) {
  if (!header) return null;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    if (key !== name) continue;
    return part.slice(separator + 1).trim();
  }
  return null;
}

export function parseSlugs(raw: string | null, limit = 40) {
  if (!raw) return [];
  const unique = new Set<string>();
  for (const piece of raw.split(",")) {
    const slug = piece.trim();
    if (!isSlug(slug)) continue;
    unique.add(slug);
    if (unique.size >= limit) break;
  }
  return [...unique];
}
