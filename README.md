# 약국찾기 (night-pharmacy)

전국 **약국 2만 4,953곳**의 요일별 영업시간을 정리해 **지금 문을 연 약국, 심야(22시 이후) 약국, 일요일·공휴일 약국**을
찾아 주는 정적 SEO 사이트입니다. 공공데이터(중앙응급의료센터 응급의료포털 E-Gen)를 직접 수집·가공했고, DB나 유료 API 없이
Next.js 정적 페이지로만 동작합니다.

- 라이브(예정): https://pharmacy.gonggongmap.com
- 수록: 운영 중 약국 **24,953곳** · 심야(22시 이후) 운영 **836곳** · 밤 10시까지 운영 **2,071곳** ·
  일요일 운영 **5,804곳** · 공휴일 운영 **6,759곳**
- 정적 페이지 **2,354개** (약국 상세 2,071 + 시·도 16 + 시·군·구 257 + 안내·기타 10) — `sitemap.xml` 2,348 URL
- 같은 계열 사이트: [달빛찾기](https://dalbit.gonggongmap.com) · [무료주차찾기](https://parking.gonggongmap.com) · [공공맵](https://gonggongmap.com)

## 데이터

| 항목 | 내용 |
| --- | --- |
| 원본 | 중앙응급의료센터 **응급의료포털 E-Gen** — 약국 찾기(일반 목록) + ‘심야운영약국 목록 다운로드’ |
| 출처 | https://e-gen.or.kr/egen/search_pharmacy.do?searchType=general |
| 수집 | `scripts/fetch_grid.py`(시·도 16개 전체 목록), `scripts/crawl_egen.py`(지도 반경 검색 교차 확인) |
| 수집일 | 2026-11-30 |
| 가공 | `scripts/build_data.py` → `data/*.json`, `public/data/pharmacy-index.json` |

### 가공 규칙

- E-Gen 목록의 운영 상태가 `Y`(운영 중)인 약국만 수록합니다. 폐업·휴업으로 표시된 582곳은 제외하고 건수만 남깁니다.
- 요일별 **영업 시작·종료 시각**과 **공휴일 시간**, **일요일 주차 운영(1~5째 주)** 표시를 원본 그대로 옮깁니다.
  `25:00`처럼 자정을 넘긴 종료 시각은 화면에서 `새벽 01:00`으로 함께 보여 줍니다.
- 시·군·구는 **도로명주소** 기준으로 나눕니다(`수원시 영통구`처럼 시 아래 구가 있으면 두 단어를 함께 사용).
- E-Gen이 따로 공개하는 **심야운영약국 목록 738곳**과 전화번호·약국명으로 대조해 `E-Gen 심야운영약국` 표시를 붙입니다.
- 심야(22시 이후)는 22시를 **넘겨** 문을 닫는 날이 있는 약국(836곳)으로 봅니다. 22시 정각 마감은 `밤 10시까지 운영`으로
  따로 구분합니다.
- 상세 페이지는 **밤 10시(22시)까지 운영하는 약국 2,071곳**에 만듭니다. 그 밖의 약국(평일만 운영, 일요일·공휴일만 운영)은
  시·군·구 페이지 목록에 영업시간·전화번호와 함께 표시됩니다(정적 페이지 수·빌드 시간 예산).
- 값이 비어 있는 요일은 추정하지 않고 `영업시간 미등록`으로 표시합니다.

## 페이지

| 경로 | 내용 |
| --- | --- |
| `/` | 현재 시각(KST) 기준 영업 중 약국 검색, 심야·일요일·공휴일 필터, 시·도 바로가기, 늦게까지 여는 약국, FAQ |
| `/region/[시·도]` | 시·도 통계(전체·심야·일요일·공휴일), 지역 설명, 시·군·구 목록, 심야·휴일 약국 카드, FAQ |
| `/region/[시·도]/[시·군·구]` | 지역 소개, 통계, 심야·휴일 약국 카드, **전체 약국 목록**(가나다순·원터치 전화) |
| `/pharmacy/[약국]` | (밤 10시까지 운영하는 약국) 요일별 영업시간표, 지금 영업 여부, 전화, 네이버·카카오 지도 길찾기, 주변 심야 약국, 방문 체크리스트, FAQ |
| `/guide` | 심야약국·공공심야약국 차이, 자정 넘김·격주 일요일 읽는 법, 처방전·일반의약품, 응급 상황 대응, 연락처 |
| `/about`, `/privacy` | 데이터 출처·수집 방법·운영 원칙 / 개인정보처리방침(애드센스 쿠키 고지) |
| `/sitemap.xml`, `/robots.txt`, `/ads.txt` | 자동 생성 |

- **실시간 영업 상태**: 브라우저에서 한국 시간과 신고 시간표를 비교해 `영업 중 · 23:00까지` / `영업 전` / `영업 종료` /
  `오늘 휴무` 배지를 표시합니다. 일요일 주차와 법정공휴일(2026~2027)을 반영합니다.
- **SEO**: 페이지별 메타·canonical·OpenGraph, `Pharmacy`·`FAQPage`·`BreadcrumbList`·`CollectionPage`·`HowTo` JSON-LD,
  `sitemap.xml`(2,348 URL), `robots.txt`.
- **애드센스**: `NEXT_PUBLIC_ADSENSE_ID`가 있을 때만 스크립트·광고 슬롯이 렌더링되고 `ads.txt`가 채워집니다.
- **모바일 퍼스트**: 390px 기준 검수(가로 오버플로 0), 48px 터치 타깃, `tel:` 원터치 전화.

## 기술 스택

Next.js 16 (App Router, `generateStaticParams` 완전 정적 생성) · TypeScript · Tailwind CSS 3 · Vercel 무료 호스팅 호환
(외부 유료 API·DB 없음).

## 개발

```bash
npm install
npm run dev
npm run build     # 2,354 페이지 정적 생성 (약 4분)
```

데이터를 새로 받으려면:

```bash
python3 scripts/fetch_grid.py     # 시·도별 전체 목록 → raw/grid_*.json
python3 scripts/build_data.py     # data/*.json, public/data/pharmacy-index.json 생성
```

`raw/`는 저장소에 포함하지 않습니다(`.gitignore`).

## 환경변수

| 이름 | 설명 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 배포 도메인. 없으면 `https://pharmacy.gonggongmap.com` |
| `NEXT_PUBLIC_ADSENSE_ID` | 애드센스 `ca-pub-...`. 설정하면 광고 스크립트·슬롯과 `ads.txt`가 자동 삽입 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | 구글 서치콘솔 소유확인 값(선택) |
| `NEXT_PUBLIC_NAVER_SITE_VERIFICATION` | 네이버 서치어드바이저 소유확인 값(선택) |
| `SSG_LIMIT` | (검수용) 상세 페이지를 앞쪽 일부만 생성. 배포 시 지정하지 않음 |
| `NEXT_DIST_DIR` | (로컬 전용) 빌드 산출물 디렉터리 변경 |

## 구조

```
app/
  page.tsx                        홈
  region/[sido]/page.tsx          시·도
  region/[sido]/[sigungu]/page.tsx 시·군·구
  pharmacy/[slug]/page.tsx        약국 상세
  guide, about, privacy
  sitemap.ts, robots.ts, ads.txt/route.ts
components/  Header · Footer · SearchWidget · PharmacyCard · LiveStatus · HoursTable · Faq · AdSlot · Breadcrumb
lib/         data(데이터 로더) · hours(영업시간 계산) · text(지역·약국 문구) · seo(JSON-LD) · site
data/        pharmacies.json · regions.json · meta.json
public/data/ pharmacy-index.json (검색용 색인)
scripts/     fetch_grid.py · crawl_egen.py · build_data.py · qa.py · qa_search.py
```

## 한계와 면책

- 영업시간은 약국이 E-Gen에 신고한 값입니다. 임시 휴무·재고·조제 마감, 명절 당번약국은 반영되지 않습니다.
- 방문 전 전화 확인을 권장하며, 이 사이트는 약국·의료기관이 아닙니다. 응급 상황은 119.
