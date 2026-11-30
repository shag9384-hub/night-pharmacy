"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  DAY_LABEL,
  dayKeyFor,
  getOpenStatus,
  kstParts,
  parseCompact,
  type Hours,
  type OpenStatus,
} from "@/lib/hours";

type Item = {
  s: string;
  n: string;
  g: string;
  o: string;
  t: string;
  d: number;
  h: string;
};

type Props = {
  regions: { name: string; slug: string; count: number; night: number }[];
};

const MAX = 12;
const SLOTS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun", "holiday"] as const;

/** 색인 문자열("0900-1900|...|") → hours 객체 */
function hoursFromIndex(h: string): Hours {
  const parts = h.split("|");
  const obj: Record<string, string> = {};
  SLOTS.forEach((key, i) => {
    const raw = parts[i] ?? "";
    obj[key] = raw;
  });
  const compact = SLOTS.map((key) => `${key}=${obj[key] ? obj[key].split(",").join("*") : "-"}`).join("|");
  return parseCompact(compact);
}

function statusRank(s: OpenStatus) {
  return s.state === "open" ? 0 : s.state === "before" ? 1 : 2;
}

export default function SearchWidget({ regions }: Props) {
  const [data, setData] = useState<Item[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [sido, setSido] = useState("all");
  const [openOnly, setOpenOnly] = useState(true);
  const [nightOnly, setNightOnly] = useState(false);
  const [holidayOnly, setHolidayOnly] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [expanded, setExpanded] = useState(false);

  const load = () => {
    if (data || loading) return;
    setLoading(true);
    fetch("/data/pharmacy-index.json")
      .then((r) => r.json())
      .then((d: Item[]) => setData(d))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    // 첫 화면이 그려진 뒤 잠시 후 색인을 미리 받아 '지금 영업 중' 수가 바로 보이게 합니다.
    const t = window.setTimeout(load, 1200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enriched = useMemo(() => {
    if (!data) return [];
    const nowDate = now ?? new Date();
    return data.map((item) => {
      const hours = hoursFromIndex(item.h);
      return {
        item,
        hours,
        status: getOpenStatus(hours, nowDate),
      };
    });
  }, [data, now]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = enriched;
    if (sido !== "all") list = list.filter((x) => x.item.o === sido);
    if (needle) {
      list = list.filter(
        (x) =>
          x.item.n.toLowerCase().includes(needle) ||
          x.item.g.includes(needle) ||
          x.item.n.replace(/\s/g, "").includes(needle.replace(/\s/g, ""))
      );
    }
    if (openOnly) list = list.filter((x) => x.status.state === "open");
    if (nightOnly) list = list.filter((x) => closesLate(x.hours));
    if (holidayOnly) list = list.filter((x) => !x.hours.holiday.closed || !x.hours.sun.closed);
    return [...list].sort((a, b) => {
      const r = statusRank(a.status) - statusRank(b.status);
      if (r !== 0) return r;
      if (a.status.state === "open" && b.status.state === "open") {
        return (b.status.closesAt ?? "").localeCompare(a.status.closesAt ?? "");
      }
      return a.item.n.localeCompare(b.item.n, "ko");
    });
  }, [enriched, q, sido, openOnly, nightOnly, holidayOnly]);

  const openCount = useMemo(() => enriched.filter((x) => x.status.state === "open").length, [enriched]);
  const shown = expanded ? results : results.slice(0, MAX);
  const p = now ? kstParts(now) : null;

  return (
    <section aria-label="약국 검색" className="card overflow-hidden" onFocusCapture={load} onClick={load}>
      <div className="border-b border-ink-100 bg-deep-900 px-4 py-3 text-white sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[13px]">
          <span className="font-semibold">
            {p
              ? `${p.month}월 ${p.day}일 ${DAY_LABEL[dayKeyFor(p)]} ${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`
              : "지금 시각 확인 중"}
            <span className="ml-1 font-normal text-white/60">(한국시간)</span>
          </span>
          <span className="font-bold text-mint-200">
            {data ? (
              <>
                지금 영업 중 <span className="text-[16px] text-white">{openCount.toLocaleString("ko-KR")}</span>곳
              </>
            ) : (
              "영업 여부 확인 중…"
            )}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <label htmlFor="search-input" className="sr-only">
          약국 이름이나 동네로 검색
        </label>
        <div className="relative">
          <input
            id="search-input"
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setExpanded(false);
            }}
            onFocus={load}
            placeholder="약국 이름·동네·구 (예: 송도, 강남구, 365약국)"
            className="w-full rounded-xl border border-ink-300 bg-white px-4 py-3.5 pr-10 text-[16px] text-ink-900 outline-none placeholder:text-ink-500/70 focus:border-mint-500 focus:ring-2 focus:ring-mint-100"
            inputMode="search"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
        </div>

        <div className="mt-3 -mx-1 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSido("all")}
            className={`chip shrink-0 border px-3 py-2 ${
              sido === "all" ? "border-deep-900 bg-deep-900 text-white" : "border-ink-100 bg-white text-ink-700"
            }`}
            aria-pressed={sido === "all"}
          >
            전국
          </button>
          {regions.map((r) => (
            <button
              key={r.slug}
              type="button"
              onClick={() => {
                setSido(r.slug);
                setExpanded(false);
                load();
              }}
              className={`chip shrink-0 border px-3 py-2 ${
                sido === r.slug ? "border-deep-900 bg-deep-900 text-white" : "border-ink-100 bg-white text-ink-700"
              }`}
              aria-pressed={sido === r.slug}
            >
              {r.name}
              <span className={sido === r.slug ? "text-white/60" : "text-ink-500"}>{r.night}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="flex cursor-pointer select-none items-center gap-2 rounded-lg bg-ink-100/60 px-2.5 py-2 text-[13.5px] font-semibold text-ink-700">
            <input
              type="checkbox"
              checked={openOnly}
              onChange={(e) => {
                setOpenOnly(e.target.checked);
                setExpanded(false);
              }}
              className="h-4.5 w-4.5 rounded border-ink-300 text-mint-500 focus:ring-mint-100"
            />
            지금 영업 중
          </label>
          <label className="flex cursor-pointer select-none items-center gap-2 rounded-lg bg-ink-100/60 px-2.5 py-2 text-[13.5px] font-semibold text-ink-700">
            <input
              type="checkbox"
              checked={nightOnly}
              onChange={(e) => {
                setNightOnly(e.target.checked);
                setExpanded(false);
              }}
              className="h-4.5 w-4.5 rounded border-ink-300 text-mint-500 focus:ring-mint-100"
            />
            심야(22시~)
          </label>
          <label className="flex cursor-pointer select-none items-center gap-2 rounded-lg bg-ink-100/60 px-2.5 py-2 text-[13.5px] font-semibold text-ink-700">
            <input
              type="checkbox"
              checked={holidayOnly}
              onChange={(e) => {
                setHolidayOnly(e.target.checked);
                setExpanded(false);
              }}
              className="h-4.5 w-4.5 rounded border-ink-300 text-mint-500 focus:ring-mint-100"
            />
            일요일·공휴일
          </label>
          <span className="ml-auto text-[13px] text-ink-500">{data ? `${results.length.toLocaleString("ko-KR")}곳` : ""}</span>
        </div>
      </div>

      <div className="border-t border-ink-100 bg-ink-100/40 px-4 py-3 sm:px-5">
        {!data && (
          <p className="py-6 text-center text-[14px] text-ink-500">
            {loading ? "약국 목록을 불러오고 있습니다…" : "검색어를 입력하거나 필터를 누르면 목록을 불러옵니다."}
          </p>
        )}
        {data && results.length === 0 && (
          <div className="py-6 text-center">
            <p className="text-[15px] font-semibold text-deep-900">조건에 맞는 약국이 없습니다.</p>
            <p className="mt-1 text-[13.5px] text-ink-500">
              ‘지금 영업 중’과 ‘심야’ 필터를 끄면 전체 목록을 볼 수 있습니다. 이 목록은 심야·일요일·공휴일 운영
              약국만 담고 있어요.
            </p>
            <button
              type="button"
              onClick={() => {
                setOpenOnly(false);
                setNightOnly(false);
                setHolidayOnly(false);
                setQ("");
                setSido("all");
              }}
              className="mt-3 rounded-lg bg-white px-3 py-2 text-[13px] font-semibold text-deep-900 ring-1 ring-ink-300"
            >
              필터 초기화
            </button>
          </div>
        )}

        <ul className="grid grid-cols-1 divide-y divide-ink-100 sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0">
          {shown.map(({ item, hours, status }) => (
            <li key={item.s} className="flex items-start gap-3 border-ink-100 py-3 sm:border-b">
              <div className="min-w-0 flex-1">
                {item.d ? (
                  <Link href={`/pharmacy/${item.s}`} className="block truncate text-[15.5px] font-bold text-deep-900 hover:underline">
                    {item.n}
                  </Link>
                ) : (
                  <span className="block truncate text-[15.5px] font-bold text-deep-900">{item.n}</span>
                )}
                <p className="mt-0.5 truncate text-[12.5px] text-ink-500">
                  {item.g} · 오늘 {status.todayHours === "휴진" ? "휴무" : status.todayHours}
                </p>
                <p className="mt-1 text-[12px] font-semibold">
                  <span
                    className={
                      status.state === "open" ? "text-mint-600" : status.state === "before" ? "text-amber-600" : "text-ink-500"
                    }
                  >
                    ● {status.label} {status.detail}
                  </span>
                </p>
              </div>
              <a
                href={`tel:${item.t.replace(/[^0-9+]/g, "")}`}
                className="shrink-0 rounded-lg bg-mint-500 px-3 py-2 text-[13px] font-bold text-white"
                aria-label={`${item.n} 전화 ${item.t}`}
              >
                전화
              </a>
            </li>
          ))}
        </ul>

        {!expanded && results.length > MAX && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-2 w-full rounded-xl bg-white py-3 text-[14px] font-bold text-deep-900 ring-1 ring-ink-300"
          >
            {(results.length - MAX).toLocaleString("ko-KR")}곳 더 보기
          </button>
        )}
      </div>
    </section>
  );
}

function closesLate(hours: Hours) {  return ["mon", "tue", "wed", "thu", "fri", "sat", "sun", "holiday"].some((k) => {
    const e = hours[k as keyof Hours];
    if (!e || e.closed) return false;
    return e.ranges.some((r) => {
      const [start, end] = r.split("~");
      const [sh, sm] = start.split(":").map(Number);
      const [eh, em] = (end ?? "").split(":").map(Number);
      let endMin = eh * 60 + (em || 0);
      if (endMin <= sh * 60 + (sm || 0)) endMin += 24 * 60;
      return endMin > 22 * 60;
    });
  });
}
