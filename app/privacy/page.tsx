import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/data";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: `${SITE.name}의 개인정보처리방침입니다. 수집하는 정보, 쿠키와 광고(구글 애드센스) 사용, 이용자의 선택권을 안내합니다.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <header>
        <p className="text-[13px] font-bold text-mint-600">Privacy</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">개인정보처리방침</h1>
        <p className="mt-2 text-[14px] text-ink-500">시행일 2026년 11월 30일 · {SITE.name}</p>
      </header>

      <section className="prose-ko mt-8 max-w-none">
        <h2>1. 수집하는 정보</h2>
        <p>
          {SITE.name}은 회원가입 없이 이용하는 정보 사이트입니다. 이름, 전화번호, 주소 같은 개인정보를 직접
          입력받거나 저장하지 않습니다. 검색어는 이용자의 브라우저 안에서만 처리되며 서버로 전송되지 않습니다.
        </p>

        <h2>2. 자동으로 수집되는 정보</h2>
        <p>
          호스팅 사업자(Vercel)와 웹 분석 도구를 통해 접속 기록(IP 주소, 브라우저 종류, 방문 페이지, 접속 시각)이
          처리될 수 있습니다. 이 정보는 서비스 품질 개선과 오류 확인 목적으로만 사용하며 개인을 식별하는 데 쓰지
          않습니다.
        </p>

        <h2>3. 쿠키와 광고</h2>
        <p>
          이 사이트는 구글 애드센스(Google AdSense)를 통해 광고를 게재할 수 있습니다. 구글을 포함한 제3자 광고
          사업자는 쿠키를 사용해 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 게재합니다.
        </p>
        <ul>
          <li>
            구글이 광고 쿠키를 사용하도록 허용함으로써 이용자의 사이트 방문 기록에 기반한 맞춤 광고가 표시될 수
            있습니다.
          </li>
          <li>
            맞춤 광고를 원하지 않으면{" "}
            <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
              구글 광고 설정
            </a>
            에서 사용 중지할 수 있습니다.
          </li>
          <li>
            제3자 광고 사업자의 쿠키 사용을 한 번에 거부하려면{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              aboutads.info
            </a>
            를 이용할 수 있습니다.
          </li>
          <li>브라우저 설정에서 쿠키 저장을 거부할 수 있으며, 이 경우에도 정보 조회는 그대로 이용할 수 있습니다.</li>
        </ul>

        <h2>4. 외부 링크</h2>
        <p>
          전화 걸기, 네이버지도·카카오맵 길찾기, E-Gen 원문 보기 등 외부 서비스로 연결되는 링크가 있습니다. 연결된
          사이트의 개인정보 처리 방침은 해당 서비스가 정하며, 이 사이트는 그 내용에 대해 책임지지 않습니다.
        </p>

        <h2>5. 데이터의 정확성</h2>
        <p>
          약국 정보는 중앙응급의료센터 응급의료포털 E-Gen의 공개 자료(기준일 {meta.sourceDate})를 정리한
          것입니다. 실제 영업 여부와 다를 수 있으므로 방문 전 전화 확인을 권장하며, 정보 오류로 발생한 손해에 대해
          법적 책임을 지지 않습니다.
        </p>

        <h2>6. 이용자의 권리</h2>
        <p>
          이용자는 언제든지 쿠키 저장을 거부하거나 삭제할 수 있습니다. 개인정보와 관련한 문의는{" "}
          <a href={SITE.issues} target="_blank" rel="noopener noreferrer">
            오류 제보 페이지
          </a>
          로 보내 주시면 확인 후 답변드립니다.
        </p>

        <h2>7. 방침 변경</h2>
        <p>
          이 방침이 바뀌면 이 페이지에 변경 내용과 시행일을 게시합니다. 중요한 변경이 있을 때는 사이트 첫 화면에서
          안내합니다.
        </p>
      </section>
    </div>
  );
}
