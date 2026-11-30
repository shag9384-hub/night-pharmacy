import { SITE } from "@/lib/site";

type Props = {
  slot?: string;
  className?: string;
  label?: string;
};

/**
 * 애드센스 광고 슬롯.
 * NEXT_PUBLIC_ADSENSE_ID 가 설정된 경우에만 실제 광고 태그를 렌더링합니다.
 * (승인 전에는 아무 것도 표시하지 않아 레이아웃만 유지됩니다.)
 */
export default function AdSlot({ slot, className = "", label = "광고" }: Props) {
  if (!SITE.adsenseId) return null;
  return (
    <div className={`my-6 ${className}`}>
      <p className="mb-1 text-[11px] tracking-wide text-ink-500/70">{label}</p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={SITE.adsenseId}
        data-ad-slot={slot || "auto"}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <script
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: "(adsbygoogle = window.adsbygoogle || []).push({});" }}
      />
    </div>
  );
}
