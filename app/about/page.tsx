import type { Metadata } from "next";
import Link from "next/link";
import { meta } from "@/lib/data";
import { SITE, absUrl } from "@/lib/site";
import { DATA_NOTE } from "@/lib/text";

export const metadata: Metadata = {
  title: "서비스 소개와 데이터 출처",
  description: `${SITE.name}은 중앙응급의료센터 응급의료포털 E-Gen의 약국 목록·요일별 영업시간·심야운영약국 목록을 정리해 제공하는 공공데이터 정보 사이트입니다. 수집 방법과 기준일, 운영 원칙을 안내합니다.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <header>
        <p className="text-[13px] font-bold text-mint-600">About</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">
          {SITE.name}은 이렇게 만들었습니다
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          밤이나 일요일·공휴일에 약이 필요한데 어디가 열었는지 몰라 헛걸음하는 일을 줄이려고 만든 정보
          사이트입니다. 약국이 아니며, 의약품을 판매하거나 의료 상담을 하지 않습니다.
        </p>
      </header>

      <section className="prose-ko mt-8 max-w-none">
        <h2>데이터 출처</h2>
        <table>
          <tbody>
            <tr>
              <th className="w-[140px]">원본</th>
              <td>
                중앙응급의료센터 <strong>응급의료포털 E-Gen</strong> — 약국 찾기(일반 목록)와 ‘심야운영약국 목록
                다운로드’
              </td>
            </tr>
            <tr>
              <th>원문 주소</th>
              <td>
                <a href={SITE.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-mint-600 underline">
                  e-gen.or.kr/egen/search_pharmacy.do
                </a>
              </td>
            </tr>
            <tr>
              <th>수집 항목</th>
              <td>약국명, 도로명주소, 전화번호, 좌표, 요일별(월~일) 영업 시작·종료 시각, 공휴일 영업시간, 주 단위 일요일 운영 여부</td>
            </tr>
            <tr>
              <th>기준일</th>
              <td>{meta.sourceDate} 수집 (E-Gen 약국별 정보 갱신일은 상세 페이지에 표시)</td>
            </tr>
            <tr>
              <th>수록 규모</th>
              <td>
                운영 중인 약국 {meta.total.toLocaleString("ko-KR")}곳 · 심야(22시 이후) 운영 {meta.night.toLocaleString("ko-KR")}곳 ·
                일요일 운영 {meta.sunday.toLocaleString("ko-KR")}곳 · 공휴일 운영 {meta.holiday.toLocaleString("ko-KR")}곳
              </td>
            </tr>
            <tr>
              <th>제외</th>
              <td>E-Gen에 운영 상태가 ‘운영 중’이 아닌 것으로 표시된 약국 {meta.closed}곳은 목록에서 제외했습니다.</td>
            </tr>
          </tbody>
        </table>

        <h2>수집·가공 방법</h2>
        <ul>
          <li>E-Gen 약국 찾기 일반 목록을 시·도 단위로 내려받아 시·도·시·군·구 트리를 만들었습니다.</li>
          <li>
            같은 자료를 지도 기반 반경 검색(10km, 격자 단위)으로도 한 번 더 수집해 교차 확인했습니다(지도 수집{" "}
            {meta.crossCheck.crawled_unique.toLocaleString("ko-KR")}곳 / 목록 수집{" "}
            {meta.crossCheck.grid_unique.toLocaleString("ko-KR")}곳).
          </li>
          <li>E-Gen이 별도로 공개하는 ‘심야운영약국 목록’(전국 {meta.officialNightTotal}곳)과 전화번호로 대조해 심야약국 표시를 붙였습니다(대조 성공 {meta.officialNightMatched}곳).</li>
          <li>영업시간은 원본 표기를 그대로 옮겼습니다. ‘25:00’처럼 자정을 넘긴 표기는 화면에서 ‘새벽 01:00’으로 함께 보여 줍니다.</li>
          <li>일요일 운영 주차(1~5째 주)는 원본의 주차별 운영 표시를 그대로 반영했습니다.</li>
        </ul>

        <h2>사이트 구성</h2>
        <ul>
          <li>
            <Link href="/" className="text-mint-600 underline">
              홈
            </Link>
            : 현재 시각 기준 영업 중인 약국 검색, 심야·일요일·공휴일 필터
          </li>
          <li>/region/[시·도]: 시·도별 약국·심야·휴일 운영 현황과 시·군·구 목록</li>
          <li>/region/[시·도]/[시·군·구]: 지역 약국 전체 목록과 영업시간</li>
          <li>
            /pharmacy/[약국]: 요일별 영업시간표, 전화, 지도 길찾기, 주변 심야 약국 — 심야(22시 이후) 운영 약국{" "}
            {meta.detail.toLocaleString("ko-KR")}곳에 상세 페이지를 만듭니다. 일요일·공휴일만 운영하는 약국은 시·군·구
            페이지 목록에서 영업시간과 전화번호를 확인할 수 있습니다.
          </li>
          <li>
            <Link href="/guide" className="text-mint-600 underline">
              이용 가이드
            </Link>
            : 심야약국·공공심야약국 차이, 공휴일 영업시간 읽는 법, 응급 상황 대응
          </li>
        </ul>

        <h2>운영 원칙</h2>
        <ul>
          <li>공공데이터에 없는 값은 추정해서 채우지 않습니다. 등록되지 않은 시간은 ‘영업시간 미등록’으로 표시합니다.</li>
          <li>광고는 애드센스를 통해서만 표시하며, 광고로 수익이 발생해도 특정 약국을 추천하지 않습니다.</li>
          <li>약국을 평가하거나 순위를 매기지 않습니다. 목록 순서는 영업 여부·영업시간·이름 순입니다.</li>
          <li>오류 제보를 받으면 원본(E-Gen)과 대조해 반영합니다.</li>
        </ul>

        <h2>한계와 면책</h2>
        <p>{DATA_NOTE}</p>
        <p>
          명절·연휴 당번약국, 임시 휴무, 재고, 조제 마감 시간은 이 사이트에 없습니다. 지자체·보건소 공지와 약국
          전화 안내가 우선합니다. 응급 상황에서는 이 사이트가 아니라 119에 신고하세요.
        </p>

        <h2>함께 쓰는 공공데이터 지도</h2>
        <ul>
          {SITE.siblings.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-mint-600 underline">
                {s.name}
              </a>{" "}
              — {s.desc}
            </li>
          ))}
          <li>
            <a href={SITE.hub.url} target="_blank" rel="noopener noreferrer" className="text-mint-600 underline">
              {SITE.hub.name}
            </a>{" "}
            — {SITE.hub.note}
          </li>
        </ul>

        <p className="mt-6 text-[13px] text-ink-500">
          문의·오류 제보:{" "}
          <a href={SITE.issues} target="_blank" rel="noopener noreferrer" className="underline">
            {SITE.repo}/issues
          </a>{" "}
          · 사이트 주소: {absUrl("/")}
        </p>
      </section>
    </div>
  );
}
