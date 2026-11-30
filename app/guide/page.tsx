import type { Metadata } from "next";
import Link from "next/link";
import { meta, regions } from "@/lib/data";
import { SITE } from "@/lib/site";
import { DATA_NOTE } from "@/lib/text";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "심야·공휴일 약국 이용 가이드",
  description:
    "심야약국과 공공심야약국 차이, 지금 문 연 약국 확인법, 공휴일·자정 넘김 영업시간 읽는 법, 처방전 조제와 일반의약품, 응급 상황 대응까지 한 번에 정리했습니다.",
  alternates: { canonical: "/guide" },
};

const GUIDE_FAQ = [
  {
    q: "심야약국과 공공심야약국은 어떻게 다른가요?",
    a: "심야약국은 밤 10시(22시) 이후에도 문을 여는 약국을 통칭합니다. 공공심야약국은 지자체가 약사회와 협약해 야간·휴일 운영비를 지원하며 지정한 약국으로, 지역마다 대상과 운영 시간이 다릅니다. E-Gen의 ‘심야운영약국’ 목록은 신고된 영업시간을 기준으로 한 것이고, 공공심야약국 지정 여부는 해당 보건소 공지에서 확인해야 합니다.",
  },
  {
    q: "약국 영업시간이 21:00~25:00으로 표시되면 몇 시까지인가요?",
    a: "25:00은 다음 날 새벽 1시를 뜻합니다. 24시를 넘긴 표기는 자정 이후에도 영업한다는 의미이며, 이 사이트에서는 ‘새벽 01:00’으로 함께 표시합니다.",
  },
  {
    q: "일요일 영업시간에 ‘1, 3째 주’라고 되어 있으면 무슨 뜻인가요?",
    a: "그 달의 첫째·셋째 일요일에만 문을 연다는 뜻입니다. 격주 운영 약국은 둘째·넷째 주 일요일에는 닫으므로, 방문 전에 날짜를 확인하거나 전화로 문의하는 것이 안전합니다.",
  },
  {
    q: "공휴일 영업시간이 비어 있으면 문을 닫는 건가요?",
    a: "E-Gen에 공휴일 영업시간이 등록되지 않았다는 뜻입니다. 공휴일에는 평일 시간표가 적용되지 않는 경우가 많아, 등록된 공휴일 시간이 없으면 휴무로 보는 것이 안전합니다. 다만 당번약국으로 지정되어 임시로 여는 경우가 있으니 119·보건소 안내를 함께 확인하세요.",
  },
  {
    q: "처방전 없이 살 수 있는 약은 무엇인가요?",
    a: "해열진통제, 종합감기약, 소화제, 지사제, 상처 연고, 소독제 등 일반의약품은 처방전 없이 구입할 수 있습니다. 어린이·임산부·만성질환자는 약사 상담이 필요합니다.",
  },
  {
    q: "병원에서 받은 처방전이 있는데 밤에 조제할 수 있나요?",
    a: "약국은 처방전 조제가 기본 업무이지만, 야간·공휴일에는 조제 마감 시간이 이른 곳이 있습니다. 방문 전에 전화로 조제 가능 시간과 재고를 확인하세요. 처방전은 교부일로부터 7일(의료급여 3일) 안에 조제해야 합니다.",
  },
  {
    q: "연휴 당번약국은 어디에서 확인하나요?",
    a: "명절·연휴 당번약국은 지자체와 대한약사회가 따로 지정해 공지합니다. 응급의료포털 E-Gen, 119 구급상황관리센터(119), 보건복지상담센터(129), 거주지 보건소 홈페이지에서 확인할 수 있습니다.",
  },
  {
    q: "밤에 아이가 열이 나면 약국에 가도 되나요?",
    a: "38도 이상의 발열이라도 의식이 또렷하고 물을 마실 수 있다면 해열진통제를 구입해 대응할 수 있습니다. 다만 3개월 미만 영아의 발열, 경련, 축 처짐, 호흡이 힘든 경우에는 즉시 119 또는 야간 진료 병원을 이용하세요.",
  },
  {
    q: "응급실과 약국 중 어디로 가야 하나요?",
    a: "의식 저하, 호흡곤란, 심한 출혈, 경련, 심한 탈수, 가슴 통증은 응급 상황입니다. 119에 신고해 응급실로 가야 하며, 약국은 경증 질환의 의약품 구입·조제를 위한 곳입니다.",
  },
];

export default function GuidePage() {
  const topRegions = [...regions].sort((a, b) => b.night - a.night).slice(0, 5);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: SITE.url },
            { name: "이용 가이드", href: `${SITE.url}/guide` },
          ]),
          faqJsonLd(GUIDE_FAQ),
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: "밤·휴일에 문 연 약국 찾는 방법",
            step: [
              { "@type": "HowToStep", name: "지역 선택", text: "홈에서 시·도를 고르거나 약국명·동네로 검색합니다." },
              { "@type": "HowToStep", name: "필터 적용", text: "‘지금 영업 중’, ‘심야(22시~)’, ‘일요일·공휴일’ 필터를 켭니다." },
              { "@type": "HowToStep", name: "전화 확인", text: "카드의 전화 버튼으로 영업 여부와 재고·조제 시간을 확인합니다." },
            ],
          },
        ]}
      />

      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "이용 가이드" }]} />

      <header className="mt-3">
        <p className="text-[13px] font-bold text-mint-600">Guide</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">
          밤·휴일 약국 이용 가이드
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          밤 10시 이후, 일요일과 공휴일에 약이 필요할 때 확인할 것들을 순서대로 정리했습니다. 전국 약국{" "}
          {meta.total.toLocaleString("ko-KR")}곳의 신고 영업시간을 기준으로 안내합니다.
        </p>
      </header>

      <section className="prose-ko mt-8 max-w-none">
        <h2>1. 지금 문 연 약국 찾는 순서</h2>
        <ol>
          <li>
            <Link href="/" className="text-mint-600 underline">
              홈 검색
            </Link>
            에서 시·도 칩을 고르거나, 약국 이름·동네·구 이름을 입력합니다.
          </li>
          <li>‘지금 영업 중’이 기본으로 켜져 있습니다. 심야·일요일·공휴일 필터를 필요에 따라 추가합니다.</li>
          <li>카드에 표시된 ‘영업 중 · 23:00까지’처럼 마감 시각을 확인합니다.</li>
          <li>전화 버튼으로 영업 여부, 재고, 처방전 조제 가능 시간을 확인합니다.</li>
        </ol>
        <p>
          ‘영업 중’은 약국이 E-Gen에 신고한 요일별 시간표와 현재 한국 시각을 비교해 계산합니다. 일요일은 1~5째 주
          운영 여부까지 반영하고, 법정공휴일에는 공휴일 시간표를 우선 적용합니다.
        </p>

        <h2>2. 심야약국과 공공심야약국</h2>
        <p>
          <strong>심야약국</strong>은 밤 10시(22시) 이후에도 문을 여는 약국입니다. E-Gen은 전국 심야운영약국 목록을
          따로 공개하고 있고, 이 사이트는 그 목록(전국 {meta.officialNightTotal}곳)과 약국별 신고 시간을 대조해
          ‘E-Gen 심야운영약국’ 표시를 붙였습니다.
        </p>
        <p>
          <strong>공공심야약국</strong>은 지자체가 약사회와 협약해 야간·휴일 운영 비용을 지원하며 지정한 약국입니다.
          지역마다 지정 수와 운영 시간이 다르고, 매년 바뀌기도 합니다. 거주지 보건소 공지에서 확인할 수 있습니다.
        </p>
        <p>
          현재 심야 운영 약국이 많은 지역은 {topRegions.map((r) => `${r.name} ${r.night}곳`).join(", ")} 순입니다.
        </p>

        <h2>3. 공휴일·일요일 영업시간 읽는 법</h2>
        <ul>
          <li>
            <strong>자정을 넘긴 표기</strong>: 21:00~25:00은 다음 날 새벽 1시까지입니다. 이 사이트는 ‘21:00–새벽
            01:00’처럼 함께 표시합니다.
          </li>
          <li>
            <strong>주차 표기</strong>: 일요일 ‘1, 3째 주’는 그 달 첫째·셋째 일요일만 여는 격주 운영입니다.
          </li>
          <li>
            <strong>공휴일 칸</strong>: 공휴일 시간이 비어 있으면 공휴일에는 휴무로 보는 것이 안전합니다.
          </li>
          <li>
            <strong>연휴</strong>: 설·추석 연휴는 평일 시간표가 적용되지 않습니다. 당번약국 공지를 확인하세요.
          </li>
        </ul>

        <h2>4. 처방전과 일반의약품</h2>
        <table>
          <thead>
            <tr>
              <th>구분</th>
              <th>예시</th>
              <th>구입 방법</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>일반의약품</td>
              <td>해열진통제, 감기약, 소화제, 지사제, 연고</td>
              <td>처방전 없이 약국에서 구입</td>
            </tr>
            <tr>
              <td>전문의약품</td>
              <td>항생제, 일부 고혈압·당뇨약 등</td>
              <td>의사 처방전 필요, 약사 조제</td>
            </tr>
            <tr>
              <td>처방 조제</td>
              <td>병·의원 처방전</td>
              <td>교부일로부터 7일 이내(의료급여 3일) 조제</td>
            </tr>
          </tbody>
        </table>
        <p>
          야간·공휴일에는 조제를 일찍 마감하는 약국이 있습니다. 처방전을 들고 방문한다면 전화로 조제 가능 시간을
          먼저 확인하는 것이 좋습니다.
        </p>

        <h2>5. 응급 상황은 약국이 아닙니다</h2>
        <p>
          다음 증상은 즉시 119에 신고해 응급실로 가야 합니다. 약국은 경증 질환의 의약품 구입·조제를 위한
          곳입니다.
        </p>
        <ul>
          <li>의식이 처지거나 깨우기 어려운 경우</li>
          <li>숨쉬기 힘들거나 입술이 파래지는 경우</li>
          <li>경련, 심한 두통과 구토가 함께 있는 경우</li>
          <li>멈추지 않는 출혈, 심한 화상</li>
          <li>3개월 미만 영아의 38도 이상 발열</li>
        </ul>

        <h2>6. 전화로 물어볼 것</h2>
        <ul>
          <li>“지금 문 여셨나요? 몇 시까지 하나요?”</li>
          <li>“이 약 재고가 있나요?” (약 이름이나 성분명을 말하면 빠릅니다)</li>
          <li>“처방전 조제 지금 가능한가요?”</li>
          <li>“카드 결제 되나요?”</li>
        </ul>

        <h2>7. 급할 때 연락처</h2>
        <table>
          <tbody>
            <tr>
              <th className="w-[120px]">119</th>
              <td>구급상황관리센터 — 지금 문 연 약국·응급실 안내, 응급 상담</td>
            </tr>
            <tr>
              <th>129</th>
              <td>보건복지상담센터 — 의료·복지 상담</td>
            </tr>
            <tr>
              <th>응급의료포털</th>
              <td>
                <a href={SITE.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-mint-600 underline">
                  E-Gen
                </a>{" "}
                — 약국·병원 실시간 검색
              </td>
            </tr>
            <tr>
              <th>보건소</th>
              <td>지역 공공심야약국·연휴 당번약국 공지</td>
            </tr>
          </tbody>
        </table>
      </section>

      <AdSlot slot="guide-mid" />

      <section className="mt-10">
        <Faq items={GUIDE_FAQ} title="이용 가이드 자주 묻는 질문" />
      </section>

      <p className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">{DATA_NOTE}</p>
    </div>
  );
}
