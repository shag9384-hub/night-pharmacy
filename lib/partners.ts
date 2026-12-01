// 쿠팡 파트너스 추천 상품 — 약국찾기 「약국에서 함께 사 두면 좋은 것」
// 상품명·가격·이미지·링크는 2026-12-01 기준, 쿠팡 파트너스 Open API 검색 결과(로켓배송)를 그대로 옮겼습니다.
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
      "https://ads-partners.coupang.com/image1/T_o10TdV4uraWUWNT1zzaGg8c-ZFGCFtpAc7KKAB2SxF_xrpJTlq6qFR67NAWju6Wn5-x9BQ-VQGveQ0o6W9_ugdWfpBd1iQRbUXjj9zPTXMFTfQjbvDkwNUNUBhhgrUkYrgtYxRnQbZKF3qh_PeJtHTklEm1YLBnVGT3cMIH6v0BsJhm0WxVEdzNI1uxJKesWUfZ4qFxXKqtFyfAP-DIPsV2v7wImNcehpqjX9fACbp9ZXzDr15j7mN6r9GOktd-O14VMHne6UGzzc7KSyGu21GXsVz50L_RGnwSZGo6TnT0QHfd-MmRhZPyFg5mFMREDZuPM1-GKgyQeEoBkqaXzIIYt2lC22FOYzsGbOWIZ5anFx1b7YwWq9XyqAPj6tF4MiFhYxuZI-UHiZCokTlBebQyF21mMUZ4BDSZTNUPFMbY6QdDty4TA52ZpKvF6l-Ky4RVHOeJCzifAFjfvS6qBaysgjVDIIRDdXLtcQaCGJkm008r_7IASQLl9UkOE0XsVg_TkQhIs28VLWbtCLQDkzfwFDh3g==",
    url: "https://link.coupang.com/re/AFFSDP?lptag=AF6171758&pageKey=9295756545&itemId=27533823608&vendorItemId=91335374411&traceid=V0-153-71657bd0d60a6658&clickBeacon=1840cd70-ed51-11f1-bdca-36d269b95aea%7E3&requestid=20261201153317963277226064&token=31850C%7CMIXED&pt=1&slot=2",
    reason:
      "7칸으로 나뉜 미니 케이스라 외출할 때 하루치 약을 나눠 담기 좋습니다.",
  },
  {
    id: "5566891775",
    name: "구급 상자 케이스 (마켓플랜)",
    price: 13200,
    image:
      "https://ads-partners.coupang.com/image1/nWAqyfpsP90VvjfznXi2tvSNYDXeVmINFG-k25poj4z-BiWwGYyCeYxxQydmPLsJN852O1Ndibu1aEvhvUQtsYCHJOgKtIJfI4HInUeyg2tC4xE30h_DV5Gj6a9sq0QHqITglkSpslZ9kYw6okorei-IjNPsiMyK6-HuwevRUsJ_iweSNhisPC8lP1OWTr9mgG17IdDMBhlzQVFaNvCnXJlSRT-YDPrU6tL8CnlVIVSbHBbKGpJVJG0JiIdOszwTF6_IU4DZUCSUmexAmUz5Bt-dr84AJlH_padRr_VVn4MmNCbayg4y3yr7tH8J3tjhbLLMey0nBO7Z9J3GcO8fNZYc6u9BtZa_NzZgJ09bITKJ8cY_5mGBzVVNbr7GYoc7yvOYXmYwMOFVsqB7hRAElYZ2LoGhFqr0WC697aAv1IEe3FqjwRw05is9lf31Q_wDnba3VesPZNuKfvS27_0sj6AOncirmKIWdlUifnmxoWrSStL_Y4j5i7sjbIRLLvZJr7Rxrhw74pDqE5PesCjq5tvoK5o=",
    url: "https://link.coupang.com/re/AFFSDP?lptag=AF6171758&pageKey=5566891775&itemId=8851284340&vendorItemId=76138097030&traceid=V0-153-59354bca697f64b9&requestid=20261201153313490193338002&token=31850C%7CMIXED&pt=0&slot=4",
    reason:
      "가정이나 차 안에 두고 쓰기 좋은 기본형 구급 상자입니다.",
  },
  {
    id: "8204162643",
    name: "트리플러스 3in1 멀티비타민 (세노비스)",
    price: 35900,
    image:
      "https://ads-partners.coupang.com/image1/qseuhbJB6TYHI2zuquSl6fIuKA9bk6UfkOBEAEPt-7Pu84ttwAV5AM8p-ZLaUNS0Nk62xWfkIPGzr5C-1lGTpk71OPpUiRb7wX_IG8qfl6Q9Rx17Tx7yonFKSzxhIHvmmwfB8zb2nYUR6HHYwyOUttuwGVYAL3hl1t7X---1T8vVXoe2oZLd01W80TYxD1QOZaZp7Q33uLd5TQCdPmgeQRcMMSnHtr_ZCe5b2dv-snam3d-f6cOjlH_masNEe9n4BexjUhTL3RiNMrBswjypHnpIz1e40M3QufxOrJmBlCpn5h4MD8k6U4QIV7PNeMjXSrwINiQjunYYfO1kJfxZQgHTCFVvK33utI9PIYPTLe_ljFIJJ6ylIBxw45M1t5ngxZQGR5L00pj-akkBo2U1oprWxcRf-JY6lqkwoXAG_2bAOCqMIXtA2MdFEHX6ZL8dweFHl_XKJzZPcP5JnIG9_2bWtD1PBcXk_fkOy02eiy9TqgFYew2wzq97eQX05n6igE7F9AJot_ZCcr6SBnYi",
    url: "https://link.coupang.com/re/AFFSDP?lptag=AF6171758&pageKey=8204162643&itemId=14212971549&vendorItemId=70180815818&traceid=V0-153-b87f7dab490c59d8&requestid=20261201153348541260315236&token=31850C%7CGM&pt=0&slot=2",
    reason:
      "여러 성분을 한 번에 챙기는 멀티비타민 타입입니다. 영양제를 고를 때 비교해 볼 만한 제품입니다.",
  },
];
