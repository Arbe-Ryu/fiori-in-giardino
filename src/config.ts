export const site = {
  name: "Fiori in giardino",
  description:
    "소재, 옷 만들기, 복식사, 컬러, 디테일, 브랜드, 스타일과 실루엣을 일곱 송이 꽃으로 나누어 읽는 패션 지식 매거진.",
  locale: "ko_KR",
  lang: "ko",
} as const;

/**
 * 초고(`draft: true`)도 화면에 올릴지.
 * 발행 글만 남기려면 false로 바꾸세요. 초고는 그때 목록과 주소에서 빠져요.
 * 사이트맵과 RSS에는 어느 쪽이든 초고를 넣지 않아요.
 */
export const showDrafts = true;

/** 주소가 생기면 항목을 추가하세요. 비어 있으면 바닥글에 링크를 그리지 않아요. */
export const socials: { label: string; href: string }[] = [];
