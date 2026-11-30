import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { detailPharmacies, distanceLabel, getPharmacy, nearbyPharmacies, pharmaciesInSigungu } from "@/lib/data";
import { compactHours, formatHM, hoursLine } from "@/lib/hours";
import { absUrl, directionsUrl, naverMapUrl, SITE } from "@/lib/site";
import { DATA_NOTE, pharmacyFaq, pharmacyIntro } from "@/lib/text";
import { pharmacyJsonLd } from "@/lib/seo";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import HoursTable from "@/components/HoursTable";
import LiveStatus from "@/components/LiveStatus";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";
import { PhoneIcon } from "@/components/PharmacyCard";

export const dynamicParams = false;

// 빌드 검수용: SSG_LIMIT 을 지정하면 앞쪽 일부만 생성합니다(배포 시에는 지정하지 않음).
export function generateStaticParams() {
  const limit = Number(process.env.SSG_LIMIT || 0);
  const list = limit > 0 ? detailPharmacies.slice(0, limit) : detailPharmacies;
  return list.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPharmacy(slug);
  if (!p) return {};
  const tag = [p.night ? "심야 운영" : null, p.sunday ? "일요일 운영" : null, p.holiday ? "공휴일 운영" : null]
    .filter(Boolean)
    .join(" · ");
  const title = `${p.name} 영업시간·전화번호 (${p.sigungu})${tag ? ` — ${tag}` : ""}`;
  const description = `${p.name}(${p.address})의 요일별 영업시간과 전화번호. 평일 ${hoursLine(p.hours.mon)}, 토요일 ${hoursLine(
    p.hours.sat
  )}, 일요일 ${hoursLine(p.hours.sun)}, 공휴일 ${hoursLine(p.hours.holiday)}. ${tag ? `${tag}. ` : ""}지도 길찾기와 주변 약국 정보를 함께 확인하세요.`;
  return {
    title,
    description,
    alternates: { canonical: `/pharmacy/${p.slug}` },
    openGraph: { title, description, url: absUrl(`/pharmacy/${p.slug}`), type: "article" },
  };
}

export default async function PharmacyPage({ params }: Props) {
  const { slug } = await params;
  const p = getPharmacy(slug);
  if (!p) notFound();
  const nearby = nearbyPharmacies(p, 5);
  const faqs = pharmacyFaq(p, nearby);
  const sigunguCount = pharmaciesInSigungu(p.sidoSlug, p.sigunguSlug).length;

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: p.sido, href: absUrl(`/region/${p.sidoSlug}`) },
            { name: p.sigungu, href: absUrl(`/region/${p.sidoSlug}/${p.sigunguSlug}`) },
            { name: p.name, href: absUrl(`/pharmacy/${p.slug}`) },
          ]),
          pharmacyJsonLd(p),
          faqJsonLd(faqs),
        ]}
      />

      <Breadcrumb
        items={[
          { name: "홈", href: "/" },
          { name: p.sido, href: `/region/${p.sidoSlug}` },
          { name: p.sigungu, href: `/region/${p.sidoSlug}/${p.sigunguSlug}` },
          { name: p.name },
        ]}
      />

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          {p.night && <span className="chip bg-deep-900 text-mint-200">심야 운영</span>}
          {p.sunday && <span className="chip bg-amber-50 text-amber-700 ring-1 ring-amber-200">일요일 운영</span>}
          {p.holiday && <span className="chip bg-mint-50 text-mint-700 ring-1 ring-mint-200">공휴일 운영</span>}
          {p.officialNight && <span className="chip bg-white text-ink-500 ring-1 ring-ink-100">E-Gen 심야운영약국</span>}
          <LiveStatus schedule={compactHours(p.hours)} className="ml-auto" />
        </div>
        <h1 className="mt-2.5 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">{p.name}</h1>
        <p className="mt-1.5 text-[14.5px] text-ink-500">{p.address}</p>
      </header>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-[1.4fr_1fr_1fr]">
        <a href={p.telHref} className="btn-call col-span-2 w-full text-[17px] sm:col-span-1" aria-label={`${p.name}에 전화하기`}>
          <PhoneIcon className="h-5 w-5" />
          {p.tel}
        </a>
        <a href={naverMapUrl(p.name, p.address)} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
          네이버지도 길찾기
        </a>
        <a
          href={directionsUrl(p.name, p.lat, p.lng, p.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost w-full"
        >
          카카오맵 길찾기
        </a>
      </div>

      <section className="mt-6 rounded-2xl bg-white p-4 text-[14.5px] leading-[1.85] text-ink-700 ring-1 ring-ink-100 sm:p-5">
        <p>{pharmacyIntro(p)}</p>
      </section>

      <section className="mt-8" aria-labelledby="hours-heading">
        <h2 id="hours-heading" className="text-[20px] font-extrabold text-deep-900">
          요일별 영업시간
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          공휴일은 법정공휴일 기준 시간표가 따로 등록된 경우 적용됩니다. 자정을 넘겨 여는 시간은 ‘새벽’으로 표시합니다.
        </p>
        <div className="mt-3">
          <HoursTable hours={p.hours} name={p.name} />
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-500">
          영업시간은 약국이 E-Gen에 신고한 값입니다. 방문 전 전화({p.tel})로 확인하시면 헛걸음을 피할 수 있습니다.
        </p>
      </section>

      <AdSlot slot="pharmacy-top" />

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <h2 className="text-[16px] font-extrabold text-deep-900">한눈에 보기</h2>
          <dl className="mt-2 space-y-1.5 text-[14px]">
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink-500">심야 운영</dt>
              <dd className="font-medium text-ink-900">
                {p.night ? (p.latestClose ? `${formatHM(p.latestClose)}까지 운영하는 날 있음` : "있음") : "없음"}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink-500">일요일</dt>
              <dd className="font-medium text-ink-900">
                {p.sunday ? hoursLine(p.hours.sun) : "운영하지 않음"}
                {p.hours.sun.weeks && p.hours.sun.weeks.length > 0 && p.hours.sun.weeks.length < 5
                  ? ` (${p.hours.sun.weeks.join(", ")}째 주)`
                  : ""}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink-500">공휴일</dt>
              <dd className="font-medium text-ink-900">{p.holiday ? hoursLine(p.hours.holiday) : "운영하지 않음"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink-500">지역</dt>
              <dd className="font-medium text-ink-900">
                {p.sido} {p.sigungu} · 이 지역 약국 {sigunguCount}곳
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink-500">정보 갱신</dt>
              <dd className="font-medium text-ink-900">{p.updated || "-"} (E-Gen 등록일)</dd>
            </div>
          </dl>
        </div>
        <div className="card p-4">
          <h2 className="text-[16px] font-extrabold text-deep-900">방문 전 체크리스트</h2>
          <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-ink-700">
            {[
              "전화로 오늘 영업 여부와 조제 마감 시간을 확인하세요.",
              "처방전이 있다면 조제 가능 여부를 먼저 물어보세요.",
              "야간·공휴일에는 재고가 적을 수 있어 필요한 약을 미리 말해 두면 좋습니다.",
              "의식 저하·호흡곤란 등 위급한 증상이면 약국이 아니라 119에 신고하세요.",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[20px] font-extrabold text-deep-900">가까운 심야·휴일 약국</h2>
        {nearby.length ? (
          <ul className="mt-3 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            {nearby.map((n) => (
              <li key={n.slug} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link href={`/pharmacy/${n.slug}`} className="block truncate text-[15px] font-bold text-deep-900 hover:underline">
                    {n.name}
                  </Link>
                  <p className="truncate text-[12.5px] text-ink-500">
                    {n.sido} {n.sigungu}
                    {distanceLabel(p, n) ? ` · 직선거리 약 ${distanceLabel(p, n)}` : ""} · 평일 {hoursLine(n.hours.mon)}
                  </p>
                </div>
                <a href={n.telHref} className="shrink-0 rounded-lg bg-ink-100 px-3 py-2 text-[12.5px] font-bold text-deep-900">
                  전화
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[14px] text-ink-500">주변에 심야·휴일 운영 약국 정보가 없습니다.</p>
        )}
        <p className="mt-2 text-[12.5px] text-ink-500">
          <Link href={`/region/${p.sidoSlug}/${p.sigunguSlug}`} className="font-semibold text-deep-900 underline">
            {p.sigungu} 약국 전체 목록
          </Link>
          에서 다른 약국도 확인할 수 있습니다.
        </p>
      </section>

      <AdSlot slot="pharmacy-bottom" />

      <section className="mt-10">
        <Faq items={faqs} title={`${p.name} 자주 묻는 질문`} />
      </section>

      <div className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>{DATA_NOTE}</p>
        <p className="mt-1.5">
          정보가 실제와 다르면{" "}
          <a href={SITE.issues} target="_blank" rel="noopener noreferrer" className="font-semibold text-deep-900 underline">
            여기로 제보
          </a>
          해 주세요. 출처: {SITE.sourceName}. 지도: 네이버지도·카카오맵 검색 링크.
        </p>
      </div>
    </div>
  );
}
