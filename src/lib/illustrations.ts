import type { ImageMetadata } from "astro";
import type { MenuSlug } from "./menus";
import lino from "../assets/illustrations/lino.png";
import girasole from "../assets/illustrations/girasole.png";
import cosmea from "../assets/illustrations/cosmea.png";
import giaggiolo from "../assets/illustrations/giaggiolo.png";
import rosa from "../assets/illustrations/rosa.png";
import tulipano from "../assets/illustrations/tulipano.png";
import orchidea from "../assets/illustrations/orchidea.png";

export const illustrations: Record<MenuSlug, ImageMetadata> = {
  lino,
  girasole,
  cosmea,
  giaggiolo,
  rosa,
  tulipano,
  orchidea,
};

export const illustrationAlt: Record<MenuSlug, string> = {
  lino: "흰 종이 위, 가는 줄기 끝에 핀 하늘색 아마꽃 수채화",
  girasole: "흰 종이 위, 살짝 기운 해바라기 한 송이 수채화",
  cosmea: "흰 종이 위, 바람에 흔들리는 코스모스 수채화",
  giaggiolo: "흰 종이 위, 꽃잎이 늘어진 붓꽃과 칼 모양 잎 수채화",
  rosa: "흰 종이 위, 반쯤 핀 장미와 봉오리 수채화",
  tulipano: "흰 종이 위, 컵 모양 튤립과 넓은 잎 수채화",
  orchidea: "흰 종이 위, 휘어진 줄기의 난초 수채화",
};
