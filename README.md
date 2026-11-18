# Fiori in giardino

흰 종이 위에 올리는 패션 지식 매거진이에요. 소재, 옷 만들기, 복식사, 컬러, 디테일, 브랜드, 스타일과 실루엣을 이탈리아어 꽃 이름 일곱 개로 나누어 읽어요.

글은 마크다운 파일이고, 사이트는 Astro가 정적 파일로 만들어요. Cloudflare Pages 무료 플랜에 올릴 수 있어요. 조회수와 좋아요는 Pages Function과 D1이 담당하고, 데이터베이스를 아직 연결하지 않아도 글은 그대로 열려요. 그때는 숫자만 숨겨요.

## 로컬에서 보기

Node.js 22 이상이 필요해요.

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:4321` 을 열어요.

```bash
npm run build
npm run preview
```

`npm run build`가 만드는 결과 폴더는 `dist`예요.

## Cloudflare Pages에 연결

1. 이 저장소를 GitHub에 두고, Cloudflare 계정으로 [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages)에 들어가요.
2. **Create** → **Pages** → **Connect to Git**에서 저장소를 고르고, 프로덕션 브랜치는 `main`으로 둬요.
3. 빌드 설정은 이렇게 맞춰요.

| 항목 | 값 |
| --- | --- |
| 프레임워크 프리셋 | Astro |
| 빌드 명령 | `npm run build` |
| 빌드 출력 디렉터리 | `dist` |
| 루트 디렉터리 | `/` (저장소 루트) |

4. 환경 변수 `SITE_URL`을 실제 주소로 넣어요. 예: `https://fiori-in-giardino.pages.dev`. 끝에 슬래시는 붙이지 않아요. 사이트맵, RSS, 공유 주소가 이 값을 써요. 비워 두면 기본값 `https://fiori-in-giardino.pages.dev`를 써요.
5. 저장하면 첫 배포가 시작돼요. 끝나면 `*.pages.dev` 주소로 열려요. 도메인은 나중에 연결해도 돼요.

정적 페이지는 `public/_routes.json` 때문에 Functions를 타지 않아요. 글 트래픽은 Pages의 무료 정적 요청으로 남고, `/api/*`만 함수가 받아요. 함수 호출 한도를 넘긴 날에도 글이 계속 열리게 하려면 Pages 프로젝트의 **Settings → Runtime → Fail open / closed**에서 Fail open을 고르세요. 그날은 조회수와 좋아요 기록만 멈춰요.

`main`에 글을 올리면 Pages가 다시 빌드해요. 하루 두 번 배포해도 무료 빌드 월 500회 안에 들어가요.

## D1 데이터베이스와 바인딩

조회수와 좋아요는 D1 테이블 세 개에 저장해요. 스키마는 저장소 루트의 [`schema.sql`](schema.sql)이에요.

1. 컴퓨터에서 Cloudflare에 로그인해요.

   ```bash
   npx wrangler login
   ```

2. 데이터베이스를 만들어요.

   ```bash
   npx wrangler d1 create fiori-engagement
   ```

3. 명령이 출력한 `database_id`를 [`wrangler.jsonc`](wrangler.jsonc)의 `d1_databases[0].database_id`에 붙여 넣어요. 바인딩 이름은 **`DB`** 그대로 두세요. 함수가 `env.DB`를 봐요.
4. 원격 데이터베이스에 표를 만들어요.

   ```bash
   npx wrangler d1 execute fiori-engagement --remote --file=./schema.sql
   ```

5. Git으로 배포하는 Pages 프로젝트는 이 `wrangler.jsonc`의 D1 바인딩을 읽어요. 대시보드에서 직접 넣을 때는 **Settings → Bindings → Add → D1 database**에서 변수 이름을 `DB`로, 방금 만든 `fiori-engagement`를 선택해요. 바인딩을 바꾼 뒤에는 한 번 더 배포해야 반영돼요.
6. 로컬에서 함수까지 보려면 로컬 데이터베이스에 같은 스키마를 적용한 뒤 Pages 개발 서버를 켜요.

   ```bash
   npm run build
   npm run d1:migrate:local
   npm run pages:dev
   ```

바인딩이 없거나, 표가 아직 없거나, 조회가 실패하면 API는 `{ "available": false }`를 돌려줘요. 화면의 조회수와 좋아요는 숨기고 기사와 공유 버튼은 그대로 둬요. `astro preview`처럼 함수가 없는 정적 서버에서도 같아요.

### 숫자가 세어지는 방식

- 기사 페이지가 열리면 `POST /api/articles/:slug`가 조회를 1 올려요. 브라우저에는 `fiori_vid`라는 HTTP-only 쿠키가 생겨요. 같은 브라우저에서 그 글을 새로고침하면 다시 세지 않아요.
- 하트는 로그인 없이 눌러요. 같은 브라우저에서는 한 번 누르면 좋아요, 다시 누르면 취소예요.
- 홈과 목록의 숫자는 `GET /api/articles?slugs=...`로 가져와요.
- 쿠키를 지우면 새 방문으로 세요. 계정이나 IP는 저장하지 않아요.

## 새 기사 올리기

`src/content/articles/`에 마크다운(`.md`) 또는 MDX(`.mdx`) 파일을 하나 추가해요. 파일 이름이 주소가 돼요. `linen-and-cotton.md`는 `/articles/linen-and-cotton`이에요. 파일 이름은 소문자 영어와 하이픈만 써요.

```yaml
---
title: "글 제목"
menu: lino          # lino | girasole | rosa | tulipano | orchidea | cosmea | giaggiolo
date: 2026-11-12    # YYYY-MM-DD
summary: "목록과 공유에 쓰일 두세 문장"
author: "편집부"
authorRole: "소재 에디터"   # 없어도 돼요
hero: ../../assets/articles/linen-and-cotton/hero.png # 이 기사만의 그림. 없으면 그 꽃의 수채화가 대신 나와요
heroAlt: "그림 설명"         # hero가 있으면 꼭 적어요
heroCaption: "그림 캡션"
blogUrl: "https://fioriingiardino.blogspot.com/2026/11/blog-post.html" # 블로거 글 주소. 있을 때만 블로그 카드가 보여요
topics:
  - 섬유
points:
  - "이 글에서 다루는 것"
quote:
  - "짧은 핵심 문장."
  - "두 번째 문장."
  - "세 문장까지."
semanticWrap: true   # 제목, 도입문, 소제목(h2)의 줄바꿈. 새 기사는 한국어와 영어 모두 true
sources:
  - title: "자료 이름"
    url: "https://example.org/paper"
    note: "읽은 판본이나 쪽"
draft: false
---
```

본문은 제목(h1)을 다시 쓰지 않아요. 페이지가 프런트매터의 `title`을 제목으로 그려요. 소제목은 `##`부터 시작해요.

기사의 그림은 `src/assets/articles/<slug>/`에 둬요. 대표 이미지는 `hero.png`(또는 WebP)이고, 프런트매터 `hero`는 그 파일의 상대 경로예요. `heroAlt`는 필수예요. 본문 가운데 넣는 그림도 같은 폴더에 두고 마크다운으로 적어요.

```md
![직물 조직을 확대한 수채화](../../assets/articles/linen-and-cotton/weave.png)
```

`alt`에 해당하는 대괄호 안은 비우지 않아요. 빌드가 AVIF와 WebP로 줄여요. 숫자 범위는 `1~4cm`처럼 물결 하나면 돼요. `~~이렇게~~` 두 개만 취소선이 됩니다.

확인하지 않은 수치, 연도, 인명은 적지 않아요. 출처가 없는 발행 글은 만들지 않는 쪽이 이 매거진의 원칙이에요.

`quote`는 홈의 색 띠 인용입니다. 짧은 핵심 문장 2개 또는 3개만 적어요. 이야기체로 쓰지 않아요. 표지 기사가 바뀌면 그 글의 `quote`가 띠에 나와요.

`semanticWrap: true`는 그 기사의 제목, 도입문(`summary`), 본문 소제목(h2)에 semantic-wrap 줄바꿈을 적용해요. 앞으로 올리는 기사는 한국어 파일과 영어 파일 모두 `true`로 둬요. 이미 올라간 글은 이 항목이 없으면 줄바꿈이 바뀌지 않아요.

`draft: true`인 글은 사이트에 **초고** 배너와 함께 보이지만 `noindex`이고, 사이트맵과 RSS에는 들어가지 않아요. 발행할 때 `draft: false`로 바꿔요. 초고를 화면에서도 빼려면 `src/config.ts`의 `showDrafts`를 `false`로 바꿔요.

### 영어판 기사

한국어 주소는 그대로 두고, 같은 글을 영어로 올리려면 **같은 파일 이름**으로 옆에 하나 더 만들어요.

| 언어 | 파일 | 주소 |
| --- | --- | --- |
| 한국어 | `src/content/articles/<slug>.md` | `/articles/<slug>` |
| 영어 | `src/content/articles-en/<slug>.md` | `/en/articles/<slug>` |

예: `src/content/articles/nylon.md` 옆에 `src/content/articles-en/nylon.md`를 두면 `/en/articles/nylon`이 생겨요. 프런트매터 항목은 한국어 파일과 같아요. `hero` 경로는 기사 폴더와 깊이가 같아서 그대로 `../../assets/articles/<slug>/hero.png`예요. 그림 파일은 공유해요. `title`, `summary`, `heroAlt`, `heroCaption`, `authorRole`, `topics`, `points`, `quote`, 본문은 영어로 적고, `sources`의 제목과 `url`은 한국어 파일과 같게 둬요. `quote`도 영어 파일에 짧은 문장 2–3개로 다시 적어요. `semanticWrap`은 영어 파일에도 `true`로 둬요. 인용 번호 `[1]`은 그 파일의 `sources` 순서와 맞춰요. 본문에서 다른 기사를 가리킬 때는 `/en/articles/<slug>`를 써요.

브랜드 연결 기사도 같아요. 한국어 `src/content/brands/<ref>.md` 옆에 `src/content/brands-en/<ref>.md`를 두고, 영어 기사의 `brand.ref`는 같은 `ref`를 가리켜요. 브랜드 스키마도 같고, 히어로 경로는 `../../assets/brands/<ref>/hero.png`예요.

영어 파일이 없으면 그 글의 `/en/articles/<slug>`는 만들어지지 않아요. 매일 글을 올릴 때 한국어 파일과 영어 파일을 함께 넣어요.

블로그 요약은 [Blogger](https://fioriingiardino.blogspot.com/)에 올려요. 글이 발행되면 그 주소(추적 파라미터 없이)를 한국어 파일과 영어 파일의 `blogUrl`에 같게 적어요. 기사 끝에 블로그 카드가 붙어요.

블로거 글이 쓰는 대표 이미지는 빌드마다 주소가 바뀌는 Astro 그림이 아니라, 고정 경로의 JPEG예요. 기사 히어로를 JPEG로 저장해 `public/blog/<slug>.jpg`에 둬요. 사이트에서는 `https://fiori-in-giardino.pages.dev/blog/<slug>.jpg`로 열려요. `body-measurements-and-sizing`이 그 예예요. 새 기사를 올릴 때마다 이 JPEG와 `blogUrl`을 함께 넣어요.

커밋해서 `main`에 푸시하면 Cloudflare Pages가 다시 빌드해요. 하루 한 편이면 파일 하나와 배포 한 번이에요.

### 꽃 메뉴

| 주소 | 이름 | 주제 | 요일 |
| --- | --- | --- | --- |
| `/lino` | Lino | 소재와 원단 | 월 |
| `/girasole` | Girasole | 옷 만들기 | 화 |
| `/rosa` | Rosa | 복식사 | 금 |
| `/tulipano` | Tulipano | 컬러 | 토 |
| `/orchidea` | Orchidea | 디테일 요소 | 일 |
| `/cosmea` | Cosmea | 브랜드 이야기 | 수 |
| `/giaggiolo` | Giaggiolo | 스타일과 실루엣 | 목 |

표의 순서는 메뉴 순서예요. 요일은 꽃에 붙어 있어서 메뉴 순서와 같지 않아요. 홈 맨 위의 날짜와 ‘오늘의 꽃’은 **빌드 시각의 서울 요일**이에요. 매일 배포되면 그 날의 꽃으로 바뀌어요.

## 화면

- `/` 홈. 가장 최근 글과 꽃별 목록
- `/lino`처럼 꽃마다 목록
- `/articles/파일-이름` 기사. 마스트헤드, 대표 이미지, 본문, 출처, 조회·좋아요, 블로그 카드
- `/about` 소개와 편집 원칙
- `/rss.xml` RSS
- `/sitemap-index.xml` 사이트맵

첫 글 `src/content/articles/linen-and-cotton.md`는 Lino의 리넨과 면 비교예요.

## 서체와 그림

- 마스트헤드와 꽃 이름의 영문은 [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) (SIL Open Font License 1.1).
- 한글은 [Pretendard](https://github.com/orioncactus/pretendard) Regular 한 벌이에요 (SIL Open Font License 1.1, 저작권 길형진, Reserved Font Name Pretendard). 제목의 더 무거운 단계는 이 글꼴로 그려요.
- 파일은 `public/fonts/`에 직접 두었어요. 라이선스 전문은 `public/fonts/OFL-BodoniModa.txt`, `public/fonts/OFL-Pretendard.txt`예요.

꽃 메뉴의 헤더는 `src/assets/illustrations/`의 수채화예요. 기사 그림은 그 파일을 재사용하지 않고, 위 규칙대로 기사 폴더에 따로 둬요. 기사에 대표 이미지가 없으면 그 꽃의 수채화가 대신 나와요.

인스타그램, 링크드인, 블로그의 공통 주소는 `src/config.ts`의 `socials`에 `{ label, href }`를 넣으면 바닥글에 링크가 생겨요.
