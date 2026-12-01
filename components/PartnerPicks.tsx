import {
  PARTNER_DISCLOSURE,
  PARTNER_HEADING,
  PARTNER_INTRO,
  PARTNER_PICKS,
  PARTNER_UPDATED,
} from "@/lib/partners";

export default function PartnerPicks() {
  if (!PARTNER_PICKS.length) return null;

  return (
    <section aria-labelledby="partner-heading" className="card p-5 sm:p-6">
      <div>
        <p className="text-[11.5px] font-bold tracking-wide text-ink-500">추천 제품</p>
        <h2
          id="partner-heading"
          className="mt-1 text-[19px] font-extrabold leading-snug tracking-tight text-ink-900 sm:text-[21px]"
        >
          {PARTNER_HEADING}
        </h2>
        <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-ink-500">{PARTNER_INTRO}</p>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {PARTNER_PICKS.map((p) => (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white">
            <a
              href={p.url}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="block bg-ink-100/50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.image}
                alt={p.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover"
              />
            </a>
            <div className="flex flex-1 flex-col p-4">
              <p className="line-clamp-2 text-[13.5px] font-bold leading-snug text-ink-900">{p.name}</p>
              <p className="mt-1 text-[15px] font-extrabold tracking-tight text-ink-900">
                {p.price.toLocaleString("ko-KR")}
                <span className="ml-0.5 text-[12px] font-semibold text-ink-500">원</span>
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-500">{p.reason}</p>
              <a
                href={p.url}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl border border-ink-200 px-3 py-2 text-[13px] font-bold text-ink-800 hover:border-ink-900 hover:text-ink-900"
              >
                쿠팡에서 보기 <span aria-hidden="true">↗</span>
              </a>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[11.5px] leading-relaxed text-ink-500">
        {PARTNER_DISCLOSURE} 표시 가격은 {PARTNER_UPDATED.replace(/-/g, ".")} 기준이며, 실제 판매가·재고·배송 조건은
        쿠팡에서 확인해 주세요. 상품은 공공맵이 직접 골랐고 광고비를 받고 순서를 정하지 않습니다.
      </p>
    </section>
  );
}
