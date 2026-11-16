import type { Article } from "./articles";
import { flowerForDate, isoDate } from "./dates";
import type { Locale } from "./i18n";
import { menuBySlug, menus, type Menu, type MenuSlug } from "./menus";

const WEEKDAYS = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"] as const;
const MONTHS = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
] as const;

const EN_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAY_ORDER = ["월", "화", "수", "목", "금", "토", "일"] as const;

export type Edition = {
  number: number;
  label: string;
  stamp: string;
  dateLine: string;
  season: string;
  monthYear: string;
  date: Date;
  flower: Menu;
};

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

export function padIssue(number: number) {
  return String(number).padStart(2, "0");
}

export function italianDate(date: Date) {
  const weekday = WEEKDAYS[date.getUTCDay()];
  const day = date.getUTCDate();
  const month = MONTHS[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return { weekday, day, month, year };
}

/** Primavera, Estate, Autunno, Inverno from the edition date. */
export function seasonName(date: Date, locale: Locale = "ko") {
  const month = date.getUTCMonth() + 1;
  if (locale === "en") {
    if (month >= 3 && month <= 5) return "Spring";
    if (month >= 6 && month <= 8) return "Summer";
    if (month >= 9 && month <= 11) return "Autumn";
    return "Winter";
  }
  if (month >= 3 && month <= 5) return "Primavera";
  if (month >= 6 && month <= 8) return "Estate";
  if (month >= 9 && month <= 11) return "Autunno";
  return "Inverno";
}

/**
 * N° is the count of distinct publication dates from the first article
 * through the newest one. 2026-11-11 is N° 01 when it is the first date.
 */
export function editionFrom(articles: Article[], locale: Locale = "ko"): Edition {
  const dates = [...new Set(articles.map((article) => isoDate(article.data.date)))].sort();
  const iso = dates.at(-1) ?? "2026-11-11";
  const date = utcDate(iso);
  const number = Math.max(1, dates.length);
  const year = date.getUTCFullYear();
  const label = `N° ${padIssue(number)}`;
  const named =
    locale === "en"
      ? {
          weekday: EN_WEEKDAYS[date.getUTCDay()],
          day: date.getUTCDate(),
          month: EN_MONTHS[date.getUTCMonth()],
        }
      : italianDate(date);
  const { weekday, day, month } = named;
  const dateLine = `${weekday} · ${day} ${month} ${year}`;
  return {
    number,
    label,
    stamp: `${label} · ${weekday} ${day} ${month} ${year}`,
    dateLine,
    season: `${seasonName(date, locale)} ${year}`,
    monthYear: `${month} ${year}`,
    date,
    flower: flowerForDate(date),
  };
}

export function displayWord(id: string) {
  const word = id.split("-")[0] ?? id;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function folio(articles: Article[], id: string) {
  const ordered = [...articles].sort((a, b) => {
    const byDate = b.data.date.getTime() - a.data.date.getTime();
    if (byDate !== 0) return byDate;
    return a.id.localeCompare(b.id);
  });
  const index = ordered.findIndex((article) => article.id === id);
  return index < 0 ? "" : padIssue(index + 2);
}

export function numericDate(date: Date) {
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getUTCFullYear()}`;
}

export function closingLine(markdown: string) {
  const blocks = markdown.trim().split(/\n\s*\n/);
  for (let index = blocks.length - 1; index >= 0; index -= 1) {
    const block = blocks[index].trim();
    if (!block || /^[#|>-]/.test(block) || block.startsWith("|")) continue;
    return block.replace(/\[\d+\]/g, "").replace(/\s+/g, " ").trim();
  }
  return "";
}

export function menusByWeekday() {
  return WEEKDAY_ORDER.map((day) => menus.find((menu) => menu.day === day)).filter((menu): menu is Menu => Boolean(menu));
}

export function articleCount(articles: Article[], slug: MenuSlug) {
  return articles.filter((article) => article.data.menu === slug).length;
}

export function tintFrom(hex: string) {
  const mix = (target: number, amount: number) => {
    const value = Number.parseInt(hex.slice(1), 16);
    const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) =>
      Math.round(channel * (1 - amount) + target * amount),
    );
    return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
  };
  return { tint: mix(255, 0.9), ink: mix(28, 0.42) };
}

export function menuTint(slug: string) {
  return tintFrom(menuBySlug(slug).color);
}
