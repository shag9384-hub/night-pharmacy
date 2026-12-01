export const SITE = {
  name: "약국찾기",
  title: "약국찾기 — 전국 심야·공휴일·야간 약국 찾기",
  description:
    "전국 약국 2만 4,953곳 중 지금 문을 연 약국, 밤 10시 이후까지 하는 심야약국, 일요일·공휴일에 여는 약국을 시·도·시·군·구별로 찾아보세요. 영업시간·전화번호·지도 길찾기를 한눈에 확인할 수 있습니다.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://pharmacy.gonggongmap.com",
  // 구글 애드센스 게시자 ID — 환경변수를 따로 설정하지 않아도 계정 기본값을 쓴다.
  adsenseId: process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-6276301031742679",
  // 광고 단위(AdSlot)는 실제 광고 슬롯 ID를 넣을 때까지 렌더링하지 않는다.
  adsenseUnitClient: process.env.NEXT_PUBLIC_ADSENSE_UNIT_CLIENT || "",
  repo: "https://github.com/shag9384-hub/night-pharmacy",
  issues: "https://github.com/shag9384-hub/night-pharmacy/issues",
  sourceName: "중앙응급의료센터 응급의료포털 E-Gen",
  sourceUrl: "https://e-gen.or.kr/egen/search_pharmacy.do?searchType=general",
  hub: {
    name: "공공맵",
    url: "https://gonggongmap.com",
    note: "공공데이터로 만든 생활 지도 모음",
  },
  siblings: [
    { name: "달빛찾기", desc: "달빛어린이병원 야간·휴일 소아 진료", url: "https://dalbit.gonggongmap.com" },
    { name: "무료주차찾기", desc: "전국 무료 공영주차장", url: "https://parking.gonggongmap.com" },
  ],
};

export function absUrl(path = "/"): string {
  return SITE.url + (path.startsWith("/") ? path : "/" + path);
}

export function naverMapUrl(name: string, address: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(`${name} ${address}`)}`;
}

export function kakaoMapUrl(name: string, address: string): string {
  return `https://map.kakao.com/link/search/${encodeURIComponent(`${name} ${address}`)}`;
}

export function directionsUrl(name: string, lat: number | null, lng: number | null, address: string): string {
  if (lat && lng) return `https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lng}`;
  return kakaoMapUrl(name, address);
}
