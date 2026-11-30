// 영업시간 계산 — 서버(정적 생성)와 브라우저(실시간 상태 배지)에서 함께 사용합니다.
// 시간은 모두 한국 표준시(Asia/Seoul) 기준입니다.

export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number] | "holiday";

export type HourEntry = {
  closed: boolean;
  ranges: string[];
  weeks: number[] | null;
  raw: string;
};

export type Hours = Record<DayKey, HourEntry>;

export const DAY_LABEL: Record<DayKey, string> = {
  mon: "월요일",
  tue: "화요일",
  wed: "수요일",
  thu: "목요일",
  fri: "금요일",
  sat: "토요일",
  sun: "일요일",
  holiday: "공휴일",
};

export const DAY_SHORT: Record<DayKey, string> = {
  mon: "월",
  tue: "화",
  wed: "수",
  thu: "목",
  fri: "금",
  sat: "토",
  sun: "일",
  holiday: "공휴일",
};

/** 법정공휴일 (2026-12-01 ~ 2027-12-31, 한국천문연구원 월력요항·정부 발표 기준).
 *  임시공휴일과 2028년 이후는 반영되어 있지 않습니다. */
const HOLIDAYS: Record<string, string> = {
  "2026-12-25": "기독탄신일",
  "2027-01-01": "신정",
  "2027-02-06": "설날 연휴",
  "2027-02-07": "설날",
  "2027-02-08": "설날 연휴",
  "2027-02-09": "대체공휴일(설날)",
  "2027-03-01": "삼일절",
  "2027-05-01": "노동절",
  "2027-05-03": "대체공휴일(노동절)",
  "2027-05-05": "어린이날",
  "2027-05-13": "부처님오신날",
  "2027-06-06": "현충일",
  "2027-07-17": "제헌절",
  "2027-07-19": "대체공휴일(제헌절)",
  "2027-08-15": "광복절",
  "2027-08-16": "대체공휴일(광복절)",
  "2027-09-14": "추석 연휴",
  "2027-09-15": "추석",
  "2027-09-16": "추석 연휴",
  "2027-10-03": "개천절",
  "2027-10-04": "대체공휴일(개천절)",
  "2027-10-09": "한글날",
  "2027-10-11": "대체공휴일(한글날)",
  "2027-12-25": "기독탄신일",
  "2027-12-27": "대체공휴일(기독탄신일)",
};

export const HOLIDAY_RANGE = { from: "2026-12-01", to: "2027-12-31" };

export function isoDate(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function holidayName(dateKey: string): string | null {
  return HOLIDAYS[dateKey] ?? null;
}

/** 한국 표준시 기준 날짜/시각 조각 */
export type KstParts = {
  dateKey: string;
  year: number;
  month: number;
  day: number;
  weekday: number; // 0=일요일
  minutes: number;
  hour: number;
  minute: number;
};

export function kstParts(now: Date = new Date()): KstParts {
  const shifted = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const weekday = shifted.getUTCDay();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  return {
    dateKey: isoDate(year, month, day),
    year,
    month,
    day,
    weekday,
    minutes: hour * 60 + minute,
    hour,
    minute,
  };
}

export function weekOfMonth(day: number) {
  return Math.ceil(day / 7);
}

export function dayKeyFor(p: KstParts): DayKey {
  if (holidayName(p.dateKey)) return "holiday";
  return DAY_KEYS[(p.weekday + 6) % 7];
}

export function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function parseRange(range: string): [number, number] {
  const [a, b] = range.split("~");
  return [minutesOf(a), minutesOf(b)];
}

export function formatHM(min: number) {
  if (min >= 1440) {
    const h = Math.floor(min / 60) % 24;
    const m = min % 60;
    return m === 0 ? "24:00" : `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 자정을 넘긴 마감(25:00 등)을 '새벽 01:00'처럼 읽을 수 있게 바꿉니다. */
export function prettyRange(range: string) {
  const [start, end] = range.split("~");
  const [endH, endM] = end.split(":").map(Number);
  if (endH >= 24) {
    return `${start}–새벽 ${String(endH - 24).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
  }
  return `${start}–${end}`;
}

/** 요일별 한 줄 표기 (예: 09:00–23:00, 휴진) */
export function hoursLine(entry?: HourEntry | null) {
  if (!entry || entry.closed || entry.ranges.length === 0) return "휴진";
  return entry.ranges.map(prettyRange).join(", ");
}

export type OpenStatus = {
  state: "open" | "before" | "closed";
  label: string;
  detail: string;
  todayHours: string;
  closesAt?: string;
  opensAt?: string;
};

/** 지금 이 약국이 영업 중인지 계산 */
export function getOpenStatus(hours: Hours, now: Date = new Date()): OpenStatus {
  const p = kstParts(now);
  const today = hours[dayKeyFor(p)];
  const todayHours = hoursLine(today);

  const closedToday =
    !today ||
    today.closed ||
    today.ranges.length === 0 ||
    (dayKeyFor(p) === "sun" && today.weeks && today.weeks.length > 0 && !today.weeks.includes(weekOfMonth(p.day)));

  if (!closedToday) {
    for (const r of today.ranges) {
      const [start, end] = parseRange(r);
      if (p.minutes >= start && p.minutes < end) {
        return {
          state: "open",
          label: "영업 중",
          detail: `${formatHM(end)}까지`,
          todayHours,
          closesAt: formatHM(end),
        };
      }
    }
    const upcoming = today.ranges
      .map(parseRange)
      .filter(([start]) => start > p.minutes)
      .sort((a, b) => a[0] - b[0])[0];
    if (upcoming) {
      return {
        state: "before",
        label: "영업 전",
        detail: `${formatHM(upcoming[0])} 시작`,
        todayHours,
        opensAt: formatHM(upcoming[0]),
      };
    }
  }

  // 다음 영업일 찾기 (최대 7일)
  for (let i = 1; i <= 7; i++) {
    const future = kstParts(new Date(now.getTime() + i * 24 * 60 * 60 * 1000));
    const key = dayKeyFor(future);
    const entry = hours[key];
    if (!entry || entry.closed || entry.ranges.length === 0) continue;
    if (key === "sun" && entry.weeks && entry.weeks.length > 0 && !entry.weeks.includes(weekOfMonth(future.day))) continue;
    const [start] = parseRange(entry.ranges[0]);
    const dayName = i === 1 ? "내일" : DAY_SHORT[key] + "요일";
    return {
      state: "closed",
      label: closedToday ? "오늘 휴무" : "영업 종료",
      detail: `${dayName} ${formatHM(start)} 시작`,
      todayHours,
    };
  }

  return {
    state: "closed",
    label: closedToday ? "오늘 휴무" : "영업 종료",
    detail: "이번 주 영업일 없음",
    todayHours,
  };
}

/** 카드에 넘길 압축 시간표: "mon=0900-1900|sun=0900-1500@12345|holiday=-" */
export function compactHours(hours: Hours): string {
  const keys: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun", "holiday"];
  return keys
    .map((k) => {
      const e = hours[k];
      if (!e || e.closed || e.ranges.length === 0) return `${k}=-`;
      const body = e.ranges.map((r) => r.replace(":", "").replace("~", "-")).join("*");
      const weeks = e.weeks && e.weeks.length > 0 ? "@" + e.weeks.join("") : "";
      return `${k}=${body}${weeks}`;
    })
    .join("|");
}

export function parseCompact(s: string): Hours {
  const hours = {} as Hours;
  for (const part of s.split("|")) {
    const [key, val] = part.split("=");
    if (!key || val === undefined) continue;
    if (val === "-") {
      hours[key as DayKey] = { closed: true, ranges: [], weeks: null, raw: "-" };
      continue;
    }
    const [rangePart, weekPart] = val.split("@");
    const ranges = rangePart
      .split("*")
      .filter(Boolean)
      .map((r) => {
        const [a, b] = r.split("-");
        return `${a.slice(0, 2)}:${a.slice(2)}~${b.slice(0, 2)}:${b.slice(2)}`;
      });
    hours[key as DayKey] = {
      closed: ranges.length === 0,
      ranges,
      weeks: weekPart ? weekPart.split("").map(Number) : null,
      raw: ranges.join(", "),
    };
  }
  return hours;
}

/** 요약: 평일/토/일·공휴일 대표 시간 */
export function summarizeHours(hours: Hours) {
  const weekday = ["mon", "tue", "wed", "thu", "fri"].map((k) => hours[k as DayKey]);
  const counts = new Map<string, number>();
  for (const e of weekday) {
    const key = hoursLine(e);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const weekdayLine = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "휴진";
  return {
    weekday: hoursLine(hours.mon) === weekdayLine ? weekdayLine : [...counts.keys()].join(" / "),
    sat: hoursLine(hours.sat),
    sun: hoursLine(hours.sun),
    holiday: hoursLine(hours.holiday),
    sunWeeks: hours.sun?.weeks ?? null,
  };
}

/** 그 요일에 문을 여는지 + 가장 늦게 끝나는 시각(분) */
export function closingMinute(hours: Hours, key: DayKey): number | null {
  const e = hours[key];
  if (!e || e.closed || e.ranges.length === 0) return null;
  return Math.max(...e.ranges.map((r) => parseRange(r)[1]));
}

export function openingMinute(hours: Hours, key: DayKey): number | null {
  const e = hours[key];
  if (!e || e.closed || e.ranges.length === 0) return null;
  return Math.min(...e.ranges.map((r) => parseRange(r)[0]));
}

/** '지금'과 '오늘' 문구에 쓰는 짧은 시각 */
export function nowLabel(now: Date = new Date()) {
  const p = kstParts(now);
  return {
    text: `${p.month}월 ${p.day}일 ${DAY_LABEL[dayKeyFor(p)]} ${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`,
    holiday: holidayName(p.dateKey),
    parts: p,
  };
}
