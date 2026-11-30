import type { Pharmacy, Region, Sigungu } from "./types";
import { closingMinute, formatHM, hoursLine, openingMinute, type DayKey } from "./hours";

export type Faq = { q: string; a: string };

/** 마지막 글자의 받침 유무에 따라 조사를 고릅니다. */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 > 0 ? withBatchim : withoutBatchim;
  }
  return withBatchim;
}

export const DATA_NOTE =
  "영업시간은 중앙응급의료센터 응급의료포털 E-Gen의 약국 찾기(일반 목록)에 약국이 신고한 자료를 2026년 11월 30일 기준으로 정리한 것입니다. 실제 운영은 약국 사정에 따라 달라질 수 있으니 방문 전에 전화로 확인하세요. 공휴일 시간은 법정공휴일 기준이며, 임시공휴일·연휴 당번약국은 반영되지 않습니다.";

export type GroupStats = {
  count: number;
  night: number;
  lateNight: number;
  sunday: number;
  holiday: number;
  officialNight: number;
  latest: number | null;
  earliest: number | null;
  sigunguNames: string[];
};

export function groupStats(list: Pharmacy[]): GroupStats {
  const closings = list.map((p) => p.weekdayClose).filter((v): v is number => v !== null && v < 1440);
  const openings = list
    .map((p) => openingMinute(p.hours, "mon"))
    .filter((v): v is number => v !== null);
  return {
    count: list.length,
    night: list.filter((p) => p.night).length,
    lateNight: list.filter((p) => p.lateNight).length,
    sunday: list.filter((p) => p.sunday).length,
    holiday: list.filter((p) => p.holiday).length,
    officialNight: list.filter((p) => p.officialNight).length,
    latest: closings.length ? Math.max(...closings) : null,
    earliest: openings.length ? Math.min(...openings) : null,
    sigunguNames: [...new Set(list.map((p) => p.sigungu))],
  };
}

function listNames(list: Pharmacy[], max = 3) {
  const names = list.slice(0, max).map((p) => p.name);
  return names.join(", ") + (list.length > max ? ` 외 ${list.length - max}곳` : "");
}

const SIDO_READ: Record<string, string> = {
  서울: "서울은 25개 자치구에 약국이 촘촘히 분포해, 도보 몇 분 거리에도 심야 운영 약국이나 일요일 운영 약국이 있는 지역이 많습니다.",
  부산: "부산은 서면·해운대·광안리 같은 중심가에 늦은 시간까지 여는 약국이 몰려 있고, 외곽 읍·면 지역은 영업시간이 짧은 편입니다.",
  대구: "대구는 동성로와 수성구·달서구 생활권에 심야 약국이 비교적 많습니다.",
  인천: "인천는 송도·구월·부평 등 인구 밀집 지역에 약국이 많고, 2026년 행정구역 개편으로 서해구·검단구·영종구 주소가 함께 표시됩니다.",
  대전: "대전은 서구 둔산동과 유성구 일대에 늦게까지 여는 약국이 집중되어 있습니다.",
  울산: "울산은 남구 삼산·달동 등 도심 생활권을 중심으로 심야 운영 약국이 있습니다.",
  세종: "세종은 신도시 중심으로 약국이 늘고 있지만, 심야·공휴일 운영 약국은 아직 적은 편이라 인접한 대전·청주도 함께 살펴보는 것이 좋습니다.",
  경기: "경기는 수원·성남·고양·용인 등 인구가 많은 시를 중심으로 약국이 넓게 분포합니다. 같은 경기도라도 시·군별로 밤 시간대 사정이 크게 다릅니다.",
  강원: "강원은 춘천·원주·강릉 등 시 지역에 약국이 모여 있고, 산간 읍·면은 밤에 문을 닫는 곳이 대부분입니다.",
  충북: "충북은 청주에 약국이 절반 이상 몰려 있고, 충주·제천 등은 심야 운영 약국이 적습니다.",
  충남: "충남은 천안·아산 등 북부 생활권에 약국이 집중되어 있습니다.",
  전북: "전북은 전주·익산·군산 등 서부 생활권에 약국이 많습니다.",
  전남광주: "광주광역시과 전라남도는 2026년 통합 특별시로 묶여 E-Gen에 함께 표시됩니다. 광주 도심과 전남 시·군의 약국을 한 화면에서 볼 수 있습니다.",
  경북: "경북은 포항·구미·경주 등 시 지역에 약국이 모여 있고, 군 지역은 영업시간이 짧습니다.",
  경남: "경남은 창원·김해·양산 등 동부 경남에 약국이 집중되어 있습니다.",
  제주: "제주는 제주시와 서귀포시 두 곳에 약국이 나뉘어 있어, 섬 동·서부에 따라 이동 시간이 크게 달라집니다.",
};

export function regionIntro(region: Region, list: Pharmacy[]): string[] {
  const s = groupStats(list);
  const ps: string[] = [];
  ps.push(
    `${region.name}에는 약국이 ${s.count.toLocaleString("ko-KR")}곳 있습니다. 이 가운데 밤 10시(22시) 이후까지 문을 여는 심야 운영 약국이 ${s.night}곳, 일요일에 여는 약국이 ${s.sunday}곳, 공휴일 영업시간을 등록한 약국이 ${s.holiday}곳입니다. ${s.sigunguNames.length}개 시·군·구에 나뉘어 있습니다.`
  );
  const readable = SIDO_READ[region.name];
  if (readable) ps.push(readable);
  if (s.latest) {
    ps.push(
      `평일 기준으로 가장 늦게까지 여는 약국은 ${formatHM(s.latest)}에 문을 닫습니다. 평일 밤 11시 이후까지 운영하는 곳은 ${s.lateNight}곳입니다.`
    );
  }
  ps.push(
    "늦은 밤이나 일요일·공휴일에 약이 필요하면 먼저 '지금 영업 중' 배지를 확인하고, 출발 전에 전화로 재고와 영업 여부를 확인하세요. 처방전이 있다면 조제 가능 여부도 함께 물어보는 것이 좋습니다."
  );
  return ps;
}

export function sigunguIntro(region: Region, sigungu: Sigungu, list: Pharmacy[]): string[] {
  const s = groupStats(list);
  const nightList = list.filter((p) => p.night).sort((a, b) => (b.latestClose ?? 0) - (a.latestClose ?? 0));
  const ps: string[] = [];
  ps.push(
    `${region.name} ${sigungu.name}에는 약국이 ${s.count}곳 있습니다. 이 중 일요일에 문을 여는 곳은 ${s.sunday}곳, 공휴일 영업시간을 둔 곳은 ${s.holiday}곳, 밤 10시 이후까지 운영하는 곳은 ${s.night}곳입니다.`
  );
  if (nightList.length) {
    ps.push(
      `가장 늦게까지 여는 곳은 ${listNames(nightList)}이며${
        s.latest ? ` 평일 ${formatHM(s.latest)}까지 운영합니다` : ""
      }.`
    );
  } else {
    ps.push("밤 10시 이후까지 운영하는 약국은 이 지역에 등록되어 있지 않습니다. 늦은 밤에는 같은 시·도의 다른 시·군·구 목록을 확인하세요.");
  }
  ps.push(
    "아래 목록은 요일별 영업시간과 전화번호를 함께 보여 줍니다. 카드를 누르면 상세 페이지에서 전체 시간표와 지도 길찾기를 볼 수 있습니다."
  );
  return ps;
}

export function pharmacyIntro(p: Pharmacy): string {
  const weekday = hoursLine(p.hours.mon);
  const sat = hoursLine(p.hours.sat);
  const sun = hoursLine(p.hours.sun);
  const holiday = hoursLine(p.hours.holiday);
  const hm = (v: string) => (v === "휴진" ? "휴무" : v);
  const parts = [
    `${p.name}${josa(p.name, "은", "는")} ${p.sido} ${p.sigungu}에 있는 약국입니다.`,
    `영업시간은 평일 ${hm(weekday)}, 토요일 ${hm(sat)}, 일요일 ${hm(sun)}, 공휴일 ${hm(holiday)}입니다.`,
  ];
  if (p.night) {
    const latest = p.latestClose;
    parts.push(
      `밤 10시(22시)를 넘겨 운영하는 심야 약국${latest ? `으로, 가장 늦게는 ${formatHM(latest)}까지 영업합니다` : "입니다"}.`
    );
  } else if (p.lateEvening) {
    parts.push("늦게는 밤 10시(22시)까지 운영합니다. 그보다 늦은 시간에는 문을 닫습니다.");
  }
  if (!p.sunday) parts.push("일요일에는 운영하지 않습니다.");
  if (p.officialNight) {
    parts.push("E-Gen이 공개하는 '심야운영약국' 목록에도 포함된 약국입니다.");
  }
  parts.push("영업시간은 약국이 신고한 자료이므로 방문 전에 전화로 확인하는 것이 가장 확실합니다.");
  return parts.join(" ");
}

export function regionFaq(region: Region, list: Pharmacy[]): Faq[] {
  const s = groupStats(list);
  const nightTop = list
    .filter((p) => p.night)
    .sort((a, b) => (b.latestClose ?? 0) - (a.latestClose ?? 0))
    .slice(0, 3);
  const faqs: Faq[] = [
    {
      q: `${region.name}에는 약국이 몇 곳 있나요?`,
      a: `2026년 11월 30일 기준 ${region.name}에는 약국이 ${s.count.toLocaleString("ko-KR")}곳 있습니다. 이 중 심야(밤 10시 이후) 운영 약국 ${s.night}곳, 일요일 운영 ${s.sunday}곳, 공휴일 운영 ${s.holiday}곳이며 ${s.sigunguNames.length}개 시·군·구에 분포합니다.`,
    },
    {
      q: `${region.name}에서 지금 문을 연 약국은 어떻게 찾나요?`,
      a: "각 약국 카드의 '영업 중' 배지는 E-Gen에 등록된 요일별 영업시간과 현재 시각(한국시간)을 비교해 표시합니다. 일요일은 1~5째 주 운영 여부까지 반영합니다. 표시와 실제가 다를 수 있으므로 전화로 확인하는 것이 가장 정확합니다.",
    },
  ];
  if (nightTop.length) {
    faqs.push({
      q: `${region.name}에서 밤늦게까지 하는 약국은 어디인가요?`,
      a: `${nightTop.map((p) => `${p.name}(${p.sigungu}, ${hoursLine(p.hours.mon)})`).join(", ")}${
        s.night > 3 ? ` 외 ${s.night - 3}곳` : ""
      } 등입니다. 평일 기준 영업시간이며, 주말·공휴일 시간은 다를 수 있습니다.`,
    });
  }
  faqs.push(
    {
      q: `${region.name}에서 일요일이나 공휴일에 여는 약국은 몇 곳인가요?`,
      a: `일요일 영업시간이 등록된 약국은 ${s.sunday}곳, 공휴일 영업시간이 등록된 약국은 ${s.holiday}곳입니다. 공휴일에는 공휴일 시간표가 따로 등록된 약국만 문을 여는 경우가 많으니 방문 전에 확인하세요.`,
    },
    {
      q: "심야약국과 공공심야약국은 다른가요?",
      a: "E-Gen의 '심야운영약국' 목록은 밤 10시(22시) 이후까지 운영하는 약국을 모아 공개하는 자료입니다. 지자체가 따로 지정하는 '공공심야약국'은 지역별로 운영 방식과 시간이 다르므로, 해당 보건소 공지를 함께 확인하는 것이 좋습니다.",
    },
    {
      q: "처방전 없이 약국에서 살 수 있는 약은 무엇인가요?",
      a: "해열진통제, 감기약, 소화제, 지사제, 상처 연고 같은 일반의약품은 처방전 없이 살 수 있습니다. 다만 어린이·임산부·만성질환자는 약사와 상담이 필요하고, 처방전이 필요한 전문의약품은 조제가 가능한 약국인지 먼저 확인해야 합니다.",
    }
  );
  return faqs;
}

export function sigunguFaq(region: Region, sigungu: Sigungu, list: Pharmacy[]): Faq[] {
  const s = groupStats(list);
  const sundayList = list.filter((p) => p.sunday);
  return [
    {
      q: `${sigungu.name}에 약국이 몇 곳 있나요?`,
      a: `네, ${region.name} ${sigungu.name}에 약국이 ${s.count}곳 있습니다. 이 중 심야 운영 ${s.night}곳, 일요일 운영 ${s.sunday}곳, 공휴일 운영 ${s.holiday}곳입니다.`,
    },
    {
      q: `${sigungu.name}에서 일요일에 여는 약국은 어디인가요?`,
      a: sundayList.length
        ? `${listNames(sundayList, 5)} 등 ${sundayList.length}곳입니다. 일요일 운영은 1·3째 주처럼 격주로 운영하는 곳도 있으니 상세 시간표를 확인하세요.`
        : `${sigungu.name}에는 일요일 운영 시간이 등록된 약국이 없습니다. 같은 ${region.name}의 다른 시·군·구를 확인하세요.`,
    },
    {
      q: `${sigungu.name}에서 밤에 문을 연 약국이 없으면 어떻게 하나요?`,
      a: `같은 ${region.name}의 다른 시·군·구 목록을 확인하거나, 119(구급상황관리센터)에 전화해 지금 문을 연 약국·응급실을 안내받을 수 있습니다. 응급 상황이라면 즉시 119에 신고하세요.`,
    },
  ];
}

export function pharmacyFaq(p: Pharmacy, nearby: Pharmacy[]): Faq[] {
  const faqs: Faq[] = [
    {
      q: `${p.name} 영업시간은 어떻게 되나요?`,
      a: `평일 ${hoursLine(p.hours.mon)}, 토요일 ${hoursLine(p.hours.sat)}, 일요일 ${hoursLine(p.hours.sun)}, 공휴일 ${hoursLine(p.hours.holiday)}입니다. E-Gen 등록 시간이며, 방문 전 전화(${p.tel})로 확인을 권합니다.`,
    },
    {
      q: `${p.name}은 밤늦게까지 하나요?`,
      a: p.night
        ? `네, ${p.latestClose ? `${formatHM(p.latestClose)}까지 운영하는 날이 있습니다.` : "밤 10시 이후까지 운영합니다."} 요일별로 마감 시간이 다를 수 있으니 위 시간표를 확인하세요.`
        : "밤 10시 이후 운영 기록은 없습니다. 늦은 밤에는 같은 지역의 심야 운영 약국을 찾아보세요.",
    },
    {
      q: `${p.name} 근처에 다른 심야·공휴일 약국이 있나요?`,
      a: nearby.length
        ? `가까운 순서로 ${nearby.map((x) => `${x.name}(${x.sigungu})`).join(", ")}이 있습니다.`
        : "근처에 심야·공휴일 운영 약국 정보가 없습니다. 지역 목록을 확인하세요.",
    },
    {
      q: `${p.name}에서 처방전 조제가 되나요?`,
      a: "약국은 처방전 조제가 기본 업무입니다. 다만 야간·공휴일에는 조제를 마감하는 시간이 이른 경우가 있으니, 병원 진료 후 방문 전에 전화로 조제 가능 시간을 확인하세요.",
    },
  ];
  return faqs;
}
