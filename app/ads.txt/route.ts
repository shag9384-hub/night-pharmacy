import { SITE } from "@/lib/site";

/**
 * 애드센스 ads.txt.
 * NEXT_PUBLIC_ADSENSE_ID(ca-pub-...) 가 설정되어 있으면 애드센스 공식 형식으로 응답하고,
 * 설정 전에는 404 대신 안내 문구만 담은 200 텍스트를 돌려줍니다.
 */
export const dynamic = "force-static";

const GOOGLE_TAG_ID = "f08c47fec0942fa0";
// 환경변수가 비어 있어도 계정 기본 게시자 ID로 응답한다.
const DEFAULT_ADSENSE_ID = "ca-pub-6276301031742679";

function toPublisherId(adsenseId: string): string {
  const trimmed = adsenseId.trim();
  return trimmed.startsWith("ca-") ? trimmed.slice(3) : trimmed;
}

export function GET() {
  const adsenseId = (SITE.adsenseId || DEFAULT_ADSENSE_ID).trim();

  const body = adsenseId
    ? `google.com, ${toPublisherId(adsenseId)}, DIRECT, ${GOOGLE_TAG_ID}\n`
    : [
        "# NEXT_PUBLIC_ADSENSE_ID 가 아직 설정되지 않았습니다.",
        "# 애드센스 계정 ID(ca-pub-...)를 Vercel 환경변수에 넣고 다시 배포하면 이 파일이 자동으로 채워집니다.",
        "",
      ].join("\n");

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
