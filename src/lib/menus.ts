export const menus = [
  {
    slug: "lino",
    name: "Lino",
    ko: "아마",
    flower: "아마꽃",
    topic: "소재와 원단",
    day: "월",
    color: "#6F9FD8",
    seed: 2,
    reason: "리넨이 바로 아마 줄기에서 나와요. 원단 이야기의 출발점이에요.",
    topics: ["섬유", "원사", "조직", "스펙", "가공", "관리"],
    scene: "가는 줄기 끝에 핀 하늘색 아마꽃",
  },
  {
    slug: "girasole",
    name: "Girasole",
    ko: "해바라기",
    flower: "해바라기",
    topic: "패턴과 인체 치수",
    day: "화",
    color: "#F2B807",
    seed: 5,
    reason: "씨앗이 나선으로 놓여요. 측정과 비례를 떠올리게 하는 꽃이에요.",
    topics: ["원형", "치수", "그레이딩", "여유", "제도"],
    scene: "살짝 기운 해바라기 한 송이",
  },
  {
    slug: "cosmea",
    name: "Cosmea",
    ko: "코스모스",
    flower: "코스모스",
    topic: "봉제와 생산",
    day: "수",
    color: "#F48FB1",
    seed: 8,
    reason: "이름인 코스모스는 질서와 장식이라는 뜻으로도 읽혀요. 공정이 차례로 맞물리는 생산의 꽃이에요.",
    topics: ["봉제", "공정", "부자재", "품질", "원가"],
    scene: "바람에 흔들리는 코스모스",
  },
  {
    slug: "giaggiolo",
    name: "Giaggiolo",
    ko: "붓꽃",
    flower: "붓꽃",
    topic: "도식화와 테크팩",
    day: "목",
    color: "#5C4BB0",
    seed: 11,
    reason: "붓꽃의 다른 이름 아이리스는 소식을 전하는 심부름꾼이었어요. 디자이너의 뜻을 공장에 전하는 작업지시서의 꽃이에요.",
    topics: ["도식화", "테크팩", "스펙", "작업지시", "커뮤니케이션"],
    scene: "꽃잎이 늘어진 붓꽃과 칼 모양 잎",
  },
  {
    slug: "rosa",
    name: "Rosa",
    ko: "장미",
    flower: "장미",
    topic: "복식사와 실루엣",
    day: "금",
    color: "#C62F3B",
    seed: 14,
    reason: "오래 길러 온 꽃이에요. 겹겹의 꽃잎이 실루엣의 층을 닮았어요.",
    topics: ["복식사", "실루엣", "시대", "용어"],
    scene: "반쯤 핀 장미와 봉오리",
  },
  {
    slug: "tulipano",
    name: "Tulipano",
    ko: "튤립",
    flower: "튤립",
    topic: "컬러",
    day: "토",
    color: "#F37A2A",
    seed: 17,
    reason: "품종마다 색이 달라요. 색의 역사와 유행을 담는 꽃이에요.",
    topics: ["색", "염색", "배색", "시즌"],
    scene: "컵 모양 튤립과 넓은 잎",
  },
  {
    slug: "orchidea",
    name: "Orchidea",
    ko: "난초",
    flower: "난초",
    topic: "디테일 요소",
    day: "일",
    color: "#A23B9A",
    seed: 20,
    reason: "작은 부분까지 구조가 정교한 꽃이에요. 칼라, 포켓, 스티치 같은 디테일을 맡겨 두었어요.",
    topics: ["칼라", "포켓", "여밈", "스티치", "장식"],
    scene: "휘어진 줄기의 난초",
  },
] as const;

export type Menu = (typeof menus)[number];
export type MenuSlug = Menu["slug"];

export const menuSlugs = menus.map((menu) => menu.slug) as [MenuSlug, ...MenuSlug[]];

export function menuBySlug(slug: string): Menu {
  const menu = menus.find((item) => item.slug === slug);
  if (!menu) throw new Error(`알 수 없는 메뉴: ${slug}`);
  return menu;
}

export function isMenuSlug(slug: string): slug is MenuSlug {
  return menus.some((menu) => menu.slug === slug);
}
