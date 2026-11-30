import Link from "next/link";
import type { Pharmacy } from "@/lib/types";
import { compactHours, hoursLine } from "@/lib/hours";
import { naverMapUrl } from "@/lib/site";
import LiveStatus from "./LiveStatus";

function badgeList(p: Pharmacy) {
  const badges: { text: string; cls: string }[] = [];
  if (p.night) badges.push({ text: "심야", cls: "bg-deep-900 text-mint-200" });
  if (p.sunday) badges.push({ text: "일요일", cls: "bg-amber-50 text-amber-700 ring-1 ring-amber-200" });
  if (p.holiday) badges.push({ text: "공휴일", cls: "bg-mint-50 text-mint-700 ring-1 ring-mint-200" });
  return badges;
}

export default function PharmacyCard({ p, showAddress = true }: { p: Pharmacy; showAddress?: boolean }) {
  const weekday = hoursLine(p.hours.mon);
  const sat = hoursLine(p.hours.sat);
  const sun = hoursLine(p.hours.sun);
  const holiday = hoursLine(p.hours.holiday);
  const nameEl = p.detail ? (
    <Link href={`/pharmacy/${p.slug}`} className="hover:underline underline-offset-4">
      {p.name}
    </Link>
  ) : (
    <span>{p.name}</span>
  );

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {badgeList(p).map((b) => (
          <span key={b.text} className={`chip ${b.cls}`}>
            {b.text}
          </span>
        ))}
        <span className="chip bg-white text-ink-500 ring-1 ring-ink-100">{p.sigungu}</span>
        <LiveStatus schedule={compactHours(p.hours)} size="sm" className="ml-auto" />
      </div>

      <h3 className="mt-2.5 text-[18px] font-extrabold leading-snug text-deep-900">{nameEl}</h3>
      {showAddress && <p className="mt-1 text-[13.5px] leading-relaxed text-ink-500">{p.address}</p>}

      <dl className="mt-3 grid grid-cols-2 gap-1 text-center text-[12px] sm:grid-cols-4 sm:text-[12.5px]">
        <div className="rounded-lg bg-ink-100/60 py-1.5">
          <dt className="text-ink-500">평일</dt>
          <dd className="font-semibold text-deep-900">{weekday}</dd>
        </div>
        <div className="rounded-lg bg-ink-100/60 py-1.5">
          <dt className="text-ink-500">토</dt>
          <dd className="font-semibold text-deep-900">{sat}</dd>
        </div>
        <div className="rounded-lg bg-ink-100/60 py-1.5">
          <dt className="text-ink-500">일</dt>
          <dd className="font-semibold text-deep-900">{sun}</dd>
        </div>
        <div className="rounded-lg bg-ink-100/60 py-1.5">
          <dt className="text-ink-500">공휴일</dt>
          <dd className="font-semibold text-deep-900">{holiday}</dd>
        </div>
      </dl>

      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <a href={p.telHref} className="btn-call" aria-label={`${p.name}에 전화하기 ${p.tel}`}>
          <PhoneIcon />
          {p.tel}
        </a>
        <a
          href={naverMapUrl(p.name, p.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
          aria-label={`${p.name} 네이버지도에서 보기`}
        >
          길찾기
        </a>
      </div>
      {p.detail ? (
        <Link href={`/pharmacy/${p.slug}`} className="mt-2 block text-center text-[13px] font-semibold text-ink-500 hover:text-deep-900">
          영업시간·상세 보기 →
        </Link>
      ) : (
        <p className="mt-2 text-center text-[12px] text-ink-500">영업시간은 위 표와 지역 목록에서 확인하세요.</p>
      )}
    </article>
  );
}

/** 시·군·구 목록처럼 수가 많은 곳에서 쓰는 한 줄 형태 */
export function PharmacyRow({ p }: { p: Pharmacy }) {
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="truncate text-[15px] font-bold text-deep-900">
            {p.detail ? (
              <Link href={`/pharmacy/${p.slug}`} className="hover:underline">
                {p.name}
              </Link>
            ) : (
              p.name
            )}
          </h3>
          {p.night && <span className="chip bg-deep-900 py-0.5 text-[10.5px] text-mint-200">심야</span>}
          {p.sunday && <span className="chip bg-amber-50 py-0.5 text-[10.5px] text-amber-700 ring-1 ring-amber-200">일</span>}
          {p.holiday && <span className="chip bg-mint-50 py-0.5 text-[10.5px] text-mint-700 ring-1 ring-mint-200">공휴일</span>}
        </div>
        <p className="mt-0.5 text-[12.5px] text-ink-500">
          평일 {hoursLine(p.hours.mon)} · 토 {hoursLine(p.hours.sat)} · 일 {hoursLine(p.hours.sun)}
        </p>
        <p className="mt-0.5 truncate text-[12px] text-ink-500">{p.address}</p>
      </div>
      <a
        href={p.telHref}
        className="shrink-0 rounded-lg bg-mint-50 px-3 py-2 text-[12.5px] font-bold text-mint-700 ring-1 ring-mint-200"
        aria-label={`${p.name} 전화 ${p.tel}`}
      >
        전화
      </a>
    </li>
  );
}

export function PhoneIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}
