import Link from "next/link";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-100 bg-white">
      <div className="wrap py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[16px] font-extrabold text-deep-900">{SITE.name}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
              전국 약국 {meta.total.toLocaleString("ko-KR")}곳의 영업시간·전화번호를 정리했습니다. 밤늦게, 일요일과
              공휴일에 문을 여는 약국을 가장 빠르게 찾을 수 있게 도와드립니다.
            </p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">바로가기</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              <li>
                <Link href="/guide" className="hover:text-deep-900">
                  심야·공휴일 약국 이용 가이드
                </Link>
              </li>
              <li>
                <Link href="/region/seoul" className="hover:text-deep-900">
                  서울 심야약국
                </Link>
              </li>
              <li>
                <Link href="/region/gyeonggi" className="hover:text-deep-900">
                  경기 심야약국
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-deep-900">
                  서비스 소개
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-deep-900">
                  개인정보처리방침
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">같이 쓰는 공공데이터 지도</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              {SITE.siblings.map((s) => (
                <li key={s.url}>
                  <a href={s.url} className="hover:text-deep-900" target="_blank" rel="noopener noreferrer">
                    {s.name}
                    <span className="block text-[12px] text-ink-500/80">{s.desc}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={SITE.hub.url} className="font-semibold hover:text-deep-900" target="_blank" rel="noopener noreferrer">
                  {SITE.hub.name} — {SITE.hub.note} ↗
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">데이터 출처</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
              {SITE.sourceName}의 약국 찾기 목록·요일별 영업시간(기준일 {meta.sourceDate})을 정리한 것입니다.
              공공데이터를 가공해 제공하며, 실제 영업 여부를 보장하지 않습니다.
            </p>
            <a
              href={SITE.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-[12px] font-semibold text-mint-600 hover:underline"
            >
              E-Gen 원본 보기 ↗
            </a>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
          <strong className="text-ink-700">안내</strong> · 이 사이트는 약국이 아니며 의약품을 판매하지 않습니다.
          응급 상황(의식 저하, 호흡곤란, 심한 출혈, 경련 등)에서는 즉시 119에 신고하세요. 영업시간은 약국 사정으로
          바뀔 수 있으므로 방문 전 전화 확인을 권장합니다.
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-ink-100 pt-5 text-[12px] text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE.name}. 공공데이터 기반 정보 제공 사이트.</p>
          <p className="flex gap-3">
            <a href={SITE.issues} target="_blank" rel="noopener noreferrer" className="hover:text-deep-900">
              정보 오류 제보
            </a>
            <Link href="/privacy" className="hover:text-deep-900">
              개인정보처리방침
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
