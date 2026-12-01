import { SITE } from "@/lib/site";

type Props = {
  slot?: string;
  className?: string;
  label?: string;
};

/**
 * 애드센스 광고 슬롯.
 * 실제 광고 슬롯 ID(NEXT_PUBLIC_ADSENSE_UNIT_CLIENT)를 설정한 경우에만 광고 태그를 렌더링합니다.
 * (슬롯 미설정 시에는 아무 것도 표시하지 않아 레이아웃만 유지됩니다.)
 */
export default function AdSlot({ slot, className = "", label = "광고" }: Props) {
  if (!SITE.adsenseUnitClient) return null;
  return (
    <div className={`my-6 ${className}`}>
      <p className="mb-1 text-[11px] tracking-wide text-ink-500/70">{label}</p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={SITE.adsenseUnitClient}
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
