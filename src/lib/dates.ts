import { menus, menuBySlug, type MenuSlug } from "./menus";

const weekdayToIndex: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

/** 서울 요일 기준. 월 Lino → 일 Orchidea. 빌드할 때마다 그 날의 꽃이 정해져요. */
export function flowerSlugForDate(date = new Date()): MenuSlug {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    weekday: "short",
  }).format(date);
  const index = weekdayToIndex[weekday] ?? 0;
  return menus[index]?.slug ?? "lino";
}

export function flowerForDate(date = new Date()) {
  return menuBySlug(flowerSlugForDate(date));
}

export function formatSeoulDate(date = new Date()) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(date);
}

/** 프런트매터의 날짜는 UTC 자정으로 읽혀요. 한국 시간으로 하루 밀리지 않게 UTC로 보여 줘요. */
export function formatArticleDate(date: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function readingMinutes(markdown: string) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/[#>*_~`-]/g, " ");
  const chars = text.replace(/\s/g, "").length;
  return Math.max(1, Math.round(chars / 450));
}
