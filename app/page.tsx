import Link from "next/link";
import type { Metadata } from "next";
import { pharmacies, regions, meta } from "@/lib/data";
import { formatHM, hoursLine } from "@/lib/hours";
import { SITE } from "@/lib/site";
import SearchWidget from "@/components/SearchWidget";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";
import PartnerPicks from "@/components/PartnerPicks";
import { DATA_NOTE, type Faq as FaqItem } from "@/lib/text";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  alternates: { canonical: "/" },
};

const HOME_FAQ: FaqItem[] = [
  {
    q: "심야약국은 무엇인가요?",
    a: "밤 10시(22시) 이후에도 문을 여는 약국을 말합니다. 중앙응급의료센터 응급의료포털 E-Gen은 전국 심야 운영 약국 목록을 공개하고 있고, 이 사이트는 그 목록과 약국별 신고 영업시간을 함께 정리해 보여 줍니다. 지자체가 따로 지정하는 '공공심야약국'은 지역마다 운영 시간이 다르므로 보건소 공지를 함께 확인하세요.",
  },
  {
    q: "일요일이나 공휴일에 문을 여는 약국은 어떻게 찾나요?",
    a: "검색 위의 '일요일·공휴일' 필터를 켜거나, 시·도 페이지에서 일요일 운영 약국 수를 확인하면 됩니다. 약국 카드에는 평일·토요일·일요일·공휴일 시간이 따로 표시되고, 일요일은 1·3째 주처럼 격주 운영 여부까지 반영합니다.",
  },
  {
    q: "지금 문을 연 약국인지 어떻게 알 수 있나요?",
    a: "'영업 중' 배지는 E-Gen에 등록된 요일별 영업시간과 현재 시각(한국시간)을 비교해 표시합니다. 페이지를 열어 둔 동안에도 1분마다 다시 계산합니다. 다만 약국이 시간을 바꾸고 신고하지 않았을 수 있으니 출발 전 전화 확인이 가장 정확합니다.",
  },
  {
    q: "처방전 없이 살 수 있는 약은 무엇인가요?",
    a: "해열진통제, 감기약, 소화제, 지사제, 상처 연고 같은 일반의약품은 처방전 없이 구입할 수 있습니다. 처방전이 필요한 전문의약품은 약사 조제가 필요하므로, 야간·공휴일에는 조제 마감 시간을 먼저 전화로 확인하세요.",
  },
  {
    q: "응급 상황인데 약국에 가도 되나요?",
    a: "의식 저하, 호흡곤란, 경련, 심한 출혈, 심한 탈수처럼 위급한 증상은 약국이 아니라 즉시 119에 신고해 응급실로 가야 합니다. 약국은 경증 질환의 의약품 구입·조제를 위한 곳입니다.",
  },
  {
    q: "데이터는 얼마나 자주 갱신되나요?",
    a: `E-Gen 약국 찾기 목록을 기준으로 정리했고, 이 사이트의 수록 기준일은 ${meta.sourceDate}입니다. 약국이 신고한 영업시간이 바뀌면 E-Gen에도 늦게 반영될 수 있습니다.`,
  },
];

export default function HomePage() {
  const lateNight = pharmacies
    .filter((p) => p.night)
    .sort((a, b) => (b.latestClose ?? 0) - (a.latestClose ?? 0) || a.name.localeCompare(b.name, "ko"))
    .slice(0, 8);

  const nightRegions = [...regions].sort((a, b) => b.night - a.night).slice(0, 6);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE.name,
            url: SITE.url,
            description: SITE.description,
            inLanguage: "ko-KR",
            publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
          },
          faqJsonLd(HOME_FAQ),
        ]}
      />

      <section className="bg-deep-900 pb-8 pt-10 text-white sm:pt-14">
        <div className="wrap">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-mint-200">
            공공데이터 기반 · {meta.sourceDate} 기준 약국 {meta.total.toLocaleString("ko-KR")}곳
          </p>
          <h1 className="mt-4 text-[28px] font-extrabold leading-[1.3] tracking-tight sm:text-[40px]">
            밤에 문 연 약국,
            <br />
            <span className="text-mint-200">지금 여는 곳</span>을 바로 찾으세요
          </h1>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-white/75 sm:text-[16px]">
            전국 약국 {meta.total.toLocaleString("ko-KR")}곳의 요일별 영업시간을 한눈에. 심야(밤 10시 이후) 운영
            {meta.night.toLocaleString("ko-KR")}곳, 일요일 운영 {meta.sunday.toLocaleString("ko-KR")}곳, 공휴일 운영{" "}
            {meta.holiday.toLocaleString("ko-KR")}곳을 현재 시각 기준으로 확인할 수 있습니다.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/80">
            <span>
              심야(22시~) <strong className="text-[17px] text-white">{meta.night.toLocaleString("ko-KR")}</strong>곳
            </span>
            <span>
              일요일 <strong className="text-[17px] text-white">{meta.sunday.toLocaleString("ko-KR")}</strong>곳
            </span>
            <span>
              공휴일 <strong className="text-[17px] text-white">{meta.holiday.toLocaleString("ko-KR")}</strong>곳
            </span>
            <span>
              <strong className="text-[17px] text-white">{meta.sidoCount}</strong>개 시·도 {meta.sigunguCount}개 시·군·구
            </span>
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-500/15 px-3 py-1.5 text-[12.5px] font-semibold text-red-100">
            <span className="h-1.5 w-1.5 rounded-full bg-red-400" aria-hidden="true" />
            응급 상황(의식 저하·호흡곤란·경련)은 즉시 119
          </p>
        </div>
      </section>

      <div className="wrap -mt-4">
        <SearchWidget
          regions={regions.map((r) => ({ name: r.name, slug: r.slug, count: r.count, night: r.night }))}
        />
      </div>

      <div className="wrap mt-10 space-y-14">
        <AdSlot slot="home-top" />

        <section id="regions" aria-labelledby="regions-heading">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="regions-heading" className="text-[22px] font-extrabold text-deep-900">
                시·도별 심야·휴일 약국
              </h2>
              <p className="mt-1 text-[14px] text-ink-500">우리 지역을 선택하면 시·군·구별 약국 목록과 영업시간을 볼 수 있습니다.</p>
            </div>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {regions.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/region/${r.slug}`}
                  className="card flex h-full flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-mint-200 hover:shadow-sm"
                >
                  <span className="text-[16px] font-extrabold text-deep-900">{r.name}</span>
                  <span className="mt-1 text-[12.5px] text-ink-500">
                    약국 {r.count.toLocaleString("ko-KR")}곳 · 심야 {r.night}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-[22px] font-extrabold text-deep-900">
            밤·휴일 약국, 이렇게 찾으세요
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                t: "필터로 바로 찾기",
                d: "‘지금 영업 중’, ‘심야(22시~)’, ‘일요일·공휴일’ 필터를 조합하면 조건에 맞는 약국만 남습니다.",
              },
              {
                t: "전화로 먼저 확인",
                d: "영업시간은 약국이 신고한 값입니다. 재고와 조제 가능 여부는 출발 전에 전화로 확인하는 것이 가장 빠릅니다.",
              },
              {
                t: "응급 상황은 119",
                d: "의식 저하·호흡곤란·경련 같은 위급한 증상은 약국이 아니라 119를 통해 응급실로 가야 합니다.",
              },
            ].map((c) => (
              <div key={c.t} className="card p-5">
                <p className="text-[16px] font-extrabold text-deep-900">{c.t}</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-700">{c.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="late-heading">
          <h2 id="late-heading" className="text-[22px] font-extrabold text-deep-900">
            가장 늦게까지 여는 심야약국
          </h2>
          <p className="mt-1 text-[14px] text-ink-500">
            E-Gen에 신고된 영업시간이 가장 늦은 약국입니다. 평일·주말 시간이 다를 수 있으니 상세 시간표를 확인하세요.
          </p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            <ul className="divide-y divide-ink-100">
              {lateNight.map((p) => (
                <li key={p.slug} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={`/pharmacy/${p.slug}`} className="block truncate text-[15px] font-bold text-deep-900 hover:underline">
                      {p.name}
                    </Link>
                    <p className="truncate text-[12.5px] text-ink-500">
                      {p.sido} {p.sigungu} · 평일 {hoursLine(p.hours.mon)}
                      {p.latestClose ? ` · 최대 ${formatHM(p.latestClose)}까지` : ""}
                    </p>
                  </div>
                  <a href={p.telHref} className="shrink-0 rounded-lg bg-mint-50 px-3 py-2 text-[12.5px] font-bold text-mint-700 ring-1 ring-mint-200">
                    전화
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-2 text-[12px] text-ink-500">
            ※ 지역별로는 {nightRegions.map((r) => `${r.name} ${r.night}곳`).join(", ")} 순으로 심야 약국이 많습니다.
          </p>
        </section>

        <AdSlot slot="home-mid" />

        <section className="card overflow-hidden bg-gradient-to-br from-deep-900 to-deep-800 p-6 text-white sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[20px] font-extrabold">처음 이용하시나요?</h2>
              <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-white/75">
                심야약국·공공심야약국 차이, 공휴일 영업시간 읽는 법, 처방전 조제와 119·129 상담까지 5분이면 확인할 수
                있습니다.
              </p>
            </div>
            <Link href="/guide" className="btn-call shrink-0 !bg-white !text-deep-900">
              이용 가이드 보기
            </Link>
          </div>
        </section>

        <Faq items={HOME_FAQ} />

        <PartnerPicks />

        <section className="rounded-2xl bg-ink-100/60 p-5 text-[13px] leading-relaxed text-ink-500">
          <h2 className="text-[15px] font-bold text-deep-900">데이터 안내</h2>
          <p className="mt-1.5">{DATA_NOTE}</p>
          <p className="mt-1.5">
            출처: {SITE.sourceName} 약국 찾기 목록·요일별 영업시간·심야운영약국 목록 (기준일 {meta.sourceDate}). 본
            사이트는 공공데이터를 정리해 제공하는 정보 서비스이며 약국이 아닙니다.
          </p>
        </section>
      </div>
    </>
  );
}
