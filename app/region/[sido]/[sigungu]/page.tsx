import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSigungu, pharmaciesInSigungu, regions } from "@/lib/data";
import type { Pharmacy } from "@/lib/types";
import { absUrl } from "@/lib/site";
import { DATA_NOTE, groupStats, sigunguFaq, sigunguIntro } from "@/lib/text";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import PharmacyCard, { PharmacyRow } from "@/components/PharmacyCard";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const dynamicParams = false;

const LIST_HEAD = 60;

function Rows({ items }: { items: Pharmacy[] }) {
  return (
    <>
      {items.map((p) => (
        <PharmacyRow key={p.slug} p={p} />
      ))}
    </>
  );
}

export function generateStaticParams() {
  const limit = Number(process.env.SSG_LIMIT || 0);
  const list = regions.flatMap((r) => r.sigungu.map((sg) => ({ sido: r.slug, sigungu: sg.slug })));
  return limit > 0 ? list.slice(0, Math.max(6, Math.ceil(limit / 20))) : list;
}

type Props = { params: Promise<{ sido: string; sigungu: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sido, sigungu } = await params;
  const found = getSigungu(sido, sigungu);
  if (!found) return {};
  const list = pharmaciesInSigungu(sido, sigungu);
  const title = `${found.sigungu.name} 약국 ${list.length}곳 — 심야·일요일·공휴일 영업시간`;
  const description = `${found.region.name} ${found.sigungu.name} 약국 ${list.length}곳의 영업시간·전화번호. 심야 운영 ${
    found.sigungu.night
  }곳, 일요일 운영 ${found.sigungu.sunday}곳, 공휴일 운영 ${found.sigungu.holiday}곳. ${list
    .slice(0, 3)
    .map((p) => p.name)
    .join(", ")}${list.length > 3 ? " 등" : ""}.`;
  return {
    title,
    description,
    alternates: { canonical: `/region/${found.region.slug}/${found.sigungu.slug}` },
    openGraph: { title, description, url: absUrl(`/region/${found.region.slug}/${found.sigungu.slug}`), type: "article" },
  };
}

export default async function SigunguPage({ params }: Props) {
  const { sido, sigungu } = await params;
  const found = getSigungu(sido, sigungu);
  if (!found) notFound();
  const { region, sigungu: sg } = found;
  const list = pharmaciesInSigungu(sido, sigungu);
  const stats = groupStats(list);
  const intro = sigunguIntro(region, sg, list);
  const faqs = sigunguFaq(region, sg, list);
  const others = region.sigungu.filter((s) => s.slug !== sg.slug);
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, "ko"));
  const head = sorted.slice(0, LIST_HEAD);
  const rest = sorted.slice(LIST_HEAD);
  const special = list
    .filter((p) => p.special)
    .sort((a, b) => (b.latestClose ?? 0) - (a.latestClose ?? 0) || a.name.localeCompare(b.name, "ko"))
    .slice(0, 8);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: region.name, href: absUrl(`/region/${region.slug}`) },
            { name: sg.name, href: absUrl(`/region/${region.slug}/${sg.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${sg.name} 약국 목록`,
            url: absUrl(`/region/${region.slug}/${sg.slug}`),
            inLanguage: "ko-KR",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: list.length,
              itemListElement: list.slice(0, 60).map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.name,
                url: absUrl(`/pharmacy/${p.slug}`),
              })),
            },
          },
          faqJsonLd(faqs),
        ]}
      />

      <Breadcrumb
        items={[
          { name: "홈", href: "/" },
          { name: region.name, href: `/region/${region.slug}` },
          { name: sg.name },
        ]}
      />

      <header className="mt-3">
        <p className="text-[13px] font-bold text-mint-600">
          <Link href={`/region/${region.slug}`} className="hover:underline">
            {region.name}
          </Link>
        </p>
        <h1 className="mt-1 text-[25px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">
          {sg.name} 약국 {list.length}곳
          <span className="mt-1 block text-[15px] font-semibold text-ink-500 sm:text-[17px]">
            {region.name} {sg.name} 심야·일요일·공휴일 영업시간
          </span>
        </h1>
      </header>

      <section className="mt-5 space-y-3 text-[15px] leading-[1.85] text-ink-700">
        {intro.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </section>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "전체 약국", v: `${stats.count}곳` },
          { k: "심야(22시~)", v: `${stats.night}곳` },
          { k: "일요일 영업", v: `${stats.sunday}곳` },
          { k: "공휴일 영업", v: `${stats.holiday}곳` },
        ].map((s) => (
          <div key={s.k} className="card px-3 py-3 text-center">
            <dt className="text-[12px] text-ink-500">{s.k}</dt>
            <dd className="mt-0.5 text-[19px] font-extrabold text-deep-900">{s.v}</dd>
          </div>
        ))}
      </dl>

      <AdSlot slot="sigungu-top" />

      {special.length > 0 && (
        <section className="mt-6">
          <h2 className="text-[19px] font-extrabold text-deep-900">심야·휴일 운영 약국</h2>
          <p className="mt-1 text-[13.5px] text-ink-500">늦은 시간과 주말에 이용할 수 있는 약국부터 보여 줍니다.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {special.map((p) => (
              <PharmacyCard key={p.slug} p={p} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-[19px] font-extrabold text-deep-900">{sg.name} 약국 전체 목록</h2>
        <p className="mt-1 text-[13.5px] text-ink-500">가나다순입니다. 전화 버튼으로 바로 연결됩니다.</p>
        <ul className="mt-3 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
          <Rows items={head} />
        </ul>
        {rest.length > 0 && (
          <details className="mt-3 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            <summary className="cursor-pointer list-none px-4 py-3 text-[14px] font-semibold text-deep-900 marker:hidden">
              나머지 {rest.length}곳 더 보기 <span className="text-ink-500">▾</span>
            </summary>
            <ul className="divide-y divide-ink-100 border-t border-ink-100">
              <Rows items={rest} />
            </ul>
          </details>
        )}
      </section>

      <section className="mt-8">
        <Faq items={faqs} title={`${sg.name} 약국 자주 묻는 질문`} />
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-extrabold text-deep-900">{region.name}의 다른 시·군·구</h2>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {others.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/region/${region.slug}/${s.slug}`}
                className="chip border border-ink-100 bg-white px-2.5 py-1.5 text-ink-700 hover:border-ink-300"
              >
                {s.name}
                <span className="text-ink-500">{s.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13.5px] leading-relaxed text-ink-500">
          지금 문을 연 약국이 없다면 <Link href="/guide" className="font-semibold text-deep-900 underline">이용 가이드</Link>
          에서 119·129 상담과 응급실 이용 방법을 확인하세요.
        </p>
      </section>

      <p className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">{DATA_NOTE}</p>
    </div>
  );
}
