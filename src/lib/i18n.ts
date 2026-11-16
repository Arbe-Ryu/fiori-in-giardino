import type { Menu } from "./menus";

export type Locale = "ko" | "en";

export const localeMeta = {
  ko: { lang: "ko", og: "ko_KR" },
  en: { lang: "en", og: "en_US" },
} as const;

export function otherLocale(locale: Locale): Locale {
  return locale === "ko" ? "en" : "ko";
}

/** Path without a language prefix. `/en/lino` and `/lino` both become `/lino`. */
export function barePath(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/en") return "/";
  if (path.startsWith("/en/")) return path.slice(3) || "/";
  return path;
}

export function withLocale(pathname: string, locale: Locale) {
  const bare = barePath(pathname);
  if (locale === "ko") return bare;
  return bare === "/" ? "/en" : `/en${bare}`;
}

export function absoluteUrl(pathname: string, origin: string | URL) {
  return new URL(pathname, origin).href;
}

export function menuText(menu: Menu, locale: Locale) {
  if (locale === "ko") {
    return {
      topic: menu.topic,
      reason: menu.reason,
      scene: menu.scene,
      dayLine: `${menu.day}요일의 꽃 · ${menu.ko}`,
    };
  }
  return {
    topic: menu.topicEn,
    reason: menu.reasonEn,
    scene: menu.sceneEn,
    dayLine: `${menu.dayEn}'s flower · ${menu.flowerEn}`,
  };
}

export function articleCountLabel(count: number, locale: Locale, today = false) {
  if (count === 0) return locale === "en" ? "Coming soon" : "Prossimamente";
  if (locale === "en") {
    const noun = count === 1 ? "article" : "articles";
    return today ? `Today's flower · ${count} ${noun}` : `${count} ${noun}`;
  }
  return today ? `오늘의 꽃 · 기사 ${count}편` : `기사 ${count}편`;
}

export function readLabel(minutes: number, locale: Locale) {
  return locale === "en" ? `${minutes} min` : `${minutes}분`;
}

export const copy = {
  ko: {
    description:
      "소재, 옷 만들기, 복식사, 컬러, 디테일, 브랜드, 스타일과 실루엣을 일곱 송이 꽃으로 나누어 읽는 패션 지식 매거진.",
    tagline: "흰 종이 위에 올리는 패션 지식",
    ogAlt: "Fiori in giardino, 흰 종이 위의 패션 지식 매거진",
    skip: "본문으로 건너뛰기",
    navLabel: "꽃 메뉴",
    about: "소개",
    homeLabel: "Fiori in giardino 홈",
    todayFlower: "오늘의 꽃",
    masthead: "패션 지식 매거진",
    editionFlower: "Edizione del giorno · 오늘의 꽃",
    coverLabel: "표지",
    coverKicker: "La copertina · 오늘의 기사",
    thisIssue: "이번 호",
    readArticle: "기사 읽기",
    fromArticle: (title: string) => `『${title}』에서`,
    recent: "최근 기사",
    gardenCaption: "요일마다 피는 일곱 송이",
    otherFlowers: "다른 꽃들",
    emptyFlower: "아직 이 꽃의 기사가 없어요. 글 파일이 추가되면 이 목록에 올라와요.",
    footerLine: "흰 종이 위에 올리는 패션 지식.",
    toc: "목차",
    inThisArticle: "이 글에서 다루는 것",
    sources: "참고문헌 · 출처",
    sourcesEmpty: "출처를 정리하는 중이에요.",
    sourcesDraft: "이 초고에는 아직 출처가 없어요.",
    draftNote: "초고 · 자리표시 글이에요. 확인하지 않은 사실과 출처는 들어 있지 않아요.",
    views: "조회",
    blogKicker: "블로그에서 쉽게 읽기",
    blogCta: "요약 글로 이동",
    like: "좋아요",
    share: "공유",
    copyLink: "링크 복사",
    kakao: "카카오톡",
    linkedin: "링크드인",
    nextKicker: "다음으로 읽기",
    readBrand: "연결 기사 읽기",
    missingTitle: "없는 페이지",
    missingDescription: "요청한 페이지를 찾지 못했어요.",
    missingHeading: "이 꽃길은 아니에요",
    missingBody: "주소를 다시 확인하거나 정원으로 돌아가 주세요.",
    aboutTitle: "소개",
    bannerText: "Read this magazine in English?",
    bannerGo: "English edition",
    bannerStay: "Stay in Korean",
    langLabel: "언어",
  },
  en: {
    description:
      "A fashion magazine that reads materials, clothes-making, dress history, color, detail, brands, and silhouette through seven flowers.",
    tagline: "Fashion knowledge, set down on white paper",
    ogAlt: "Fiori in giardino, a fashion magazine on white paper",
    skip: "Skip to content",
    navLabel: "Flower menu",
    about: "About",
    homeLabel: "Fiori in giardino home",
    todayFlower: "Today's flower",
    masthead: "Fashion knowledge",
    editionFlower: "Today's edition · Today's flower",
    coverLabel: "Cover",
    coverKicker: "La copertina · Today's article",
    thisIssue: "This issue",
    readArticle: "Read the article",
    fromArticle: (title: string) => `From “${title}”`,
    recent: "Recent articles",
    gardenCaption: "Seven flowers, one for each day",
    otherFlowers: "The other flowers",
    emptyFlower: "No article under this flower yet. It will appear here when the file is added.",
    footerLine: "Fashion knowledge, set down on white paper.",
    toc: "Contents",
    inThisArticle: "In this article",
    sources: "Sources",
    sourcesEmpty: "Sources are still being compiled.",
    sourcesDraft: "This draft has no sources yet.",
    draftNote: "Draft. A placeholder, with no unchecked facts or sources.",
    views: "Views",
    blogKicker: "Read it on the blog",
    blogCta: "Open the shorter piece",
    like: "Like",
    share: "Share",
    copyLink: "Copy link",
    kakao: "KakaoTalk",
    linkedin: "LinkedIn",
    nextKicker: "Read next",
    readBrand: "Read the linked story",
    missingTitle: "Missing page",
    missingDescription: "That page could not be found.",
    missingHeading: "This path isn't in the garden",
    missingBody: "Check the address, or return to the garden.",
    aboutTitle: "About",
    bannerText: "Read this magazine in English?",
    bannerGo: "English edition",
    bannerStay: "Stay in Korean",
    langLabel: "Language",
  },
} as const;
