// 쿠팡 파트너스 추천 상품 — 약국찾기 「약국에서 함께 사 두면 좋은 것」
// 상품명·가격·링크는 2026-12-01 기준, 쿠팡 파트너스 Open API 검색 결과(로켓배송)를 그대로 옮겼습니다.
// 가격과 재고는 수시로 바뀌므로 화면에 기준일을 함께 표시합니다.

export type PartnerPick = {
  id: string;
  name: string;
  price: number;
  image: string;
  url: string;
  /** 이 상품을 추천하는 이유 한 줄 */
  reason: string;
};

export const PARTNER_HEADING = "약국에서 함께 사 두면 좋은 것";
export const PARTNER_INTRO = "문 연 약국을 찾아간 김에 챙겨 두면 좋은 휴대용 약통과 구급함, 상비 영양제입니다.";
export const PARTNER_UPDATED = "2026-12-01";

/** 공정거래위원회 표시광고 심사지침에 따른 경제적 이해관계 고지 문구 */
export const PARTNER_DISCLOSURE =
  "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

export const PARTNER_PICKS: PartnerPick[] = [
  {
    id: "9295756545",
    name: "휴대용 미니 7칸 알약 케이스 (레디박스)",
    price: 9900,
    image:
      "/partners/9295756545.jpg",
    url: "https://link.coupang.com/re/AFFSDP?lptag=AF6171758&pageKey=9295756545&itemId=27533823608&vendorItemId=91335374411&traceid=V0-153-71657bd0d60a6658&clickBeacon=1840cd70-ed51-11f1-bdca-36d269b95aea%7E3&requestid=20261201153317963277226064&token=31850C%7CMIXED&pt=1&slot=2",
    reason:
      "7칸으로 나뉜 미니 케이스라 외출할 때 하루치 약을 나눠 담기 좋습니다.",
  },
  {
    id: "5566891775",
    name: "구급 상자 케이스 (마켓플랜)",
    price: 13200,
    image:
      "/partners/5566891775.jpg",
    url: "https://link.coupang.com/re/AFFSDP?lptag=AF6171758&pageKey=5566891775&itemId=8851284340&vendorItemId=76138097030&traceid=V0-153-59354bca697f64b9&requestid=20261201153313490193338002&token=31850C%7CMIXED&pt=0&slot=4",
    reason:
      "가정이나 차 안에 두고 쓰기 좋은 기본형 구급 상자입니다.",
  },
  {
    id: "8204162643",
    name: "트리플러스 3in1 멀티비타민 (세노비스)",
    price: 35900,
    image:
      "/partners/8204162643.jpg",
    url: "https://link.coupang.com/re/AFFSDP?lptag=AF6171758&pageKey=8204162643&itemId=14212971549&vendorItemId=70180815818&traceid=V0-153-b87f7dab490c59d8&requestid=20261201153348541260315236&token=31850C%7CGM&pt=0&slot=2",
    reason:
      "여러 성분을 한 번에 챙기는 멀티비타민 타입입니다. 영양제를 고를 때 비교해 볼 만한 제품입니다.",
  },
];
