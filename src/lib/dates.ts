import { menus, menuBySlug, type MenuSlug } from "./menus";

const weekdayToDay: Record<string, string> = {
  Mon: "월",
  Tue: "화",
  Wed: "수",
  Thu: "목",
  Fri: "금",
  Sat: "토",
  Sun: "일",
};

/** 서울 요일. 요일은 꽃에 붙어 있어요. 월 Lino, 화 Girasole, 수 Cosmea, 목 Giaggiolo, 금 Rosa, 토 Tulipano, 일 Orchidea. */
export function flowerSlugForDate(date = new Date()): MenuSlug {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    weekday: "short",
  }).format(date);
  const day = weekdayToDay[weekday] ?? "월";
  return menus.find((menu) => menu.day === day)?.slug ?? "lino";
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

export function readingMinutes(markdown: string, locale: "ko" | "en" = "ko") {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/[#>*_~`-]/g, " ");
  if (locale === "en") {
    const words = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 230));
  }
  const chars = text.replace(/\s/g, "").length;
  return Math.max(1, Math.round(chars / 450));
}
