import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";

const GOOGLE_SITE_VERIFICATIONS = Array.from(
  new Set(
    [process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION].filter((value): value is string => Boolean(value && value.trim()))
  )
);

const NAVER_SITE_VERIFICATIONS = [process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION].filter(
  (value): value is string => Boolean(value && value.trim())
);

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "심야약국",
    "공휴일 약국",
    "일요일 약국",
    "야간 약국",
    "지금 문 연 약국",
    "밤에 여는 약국",
    "24시 약국",
    "약국 영업시간",
    "공공심야약국",
    "약국찾기",
  ],
  authors: [{ name: SITE.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: {
    ...(GOOGLE_SITE_VERIFICATIONS.length ? { google: GOOGLE_SITE_VERIFICATIONS } : {}),
    other: {
      ...(NAVER_SITE_VERIFICATIONS.length ? { "naver-site-verification": NAVER_SITE_VERIFICATIONS } : {}),
      ...(SITE.adsenseId ? { "google-adsense-account": SITE.adsenseId } : {}),
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-deep-900 focus:px-4 focus:py-2 focus:text-white"
        >
          본문 바로가기
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {SITE.adsenseId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
