import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 로컬 검수에서 기존 .next 를 잠근 프로세스가 있을 때 다른 폴더로 빌드하기 위한 탈출구입니다.
  // Vercel 등 배포 환경에서는 설정하지 않으므로 기본값(.next)을 씁니다.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
