import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-20 text-center">
      <p className="text-[13px] font-bold text-mint-600">404</p>
      <h1 className="mt-2 text-[24px] font-extrabold text-deep-900 sm:text-[30px]">찾으시는 페이지가 없습니다</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-500">
        주소가 바뀌었거나 삭제된 약국 정보일 수 있습니다. 홈에서 지역이나 약국 이름으로 다시 찾아보세요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-call">
          약국 검색으로 가기
        </Link>
        <Link href="/guide" className="btn-ghost">
          이용 가이드
        </Link>
      </div>
    </div>
  );
}
