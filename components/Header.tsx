import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2" aria-label={`${SITE.name} 홈`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-deep-900">
            <CrossIcon />
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-extrabold text-deep-900">{SITE.name}</span>
            <span className="block text-[11px] font-medium text-ink-500">심야·공휴일 약국 찾기</span>
          </span>
        </Link>

        <nav aria-label="주요 메뉴" className="flex items-center gap-1 text-[13px] font-semibold text-ink-700 sm:gap-2 sm:text-[14px]">
          <Link href="/#regions" className="rounded-lg px-2.5 py-2 hover:bg-ink-100">
            지역별
          </Link>
          <Link href="/guide" className="rounded-lg px-2.5 py-2 hover:bg-ink-100">
            이용 가이드
          </Link>
          <Link href="/about" className="hidden rounded-lg px-2.5 py-2 hover:bg-ink-100 sm:block">
            소개
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function CrossIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="#6ee7b7" strokeWidth="2" aria-hidden="true">
      <path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5V3Z" strokeLinejoin="round" />
    </svg>
  );
}

export function MoonIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8Z" strokeLinejoin="round" />
    </svg>
  );
}

export function SunIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
    </svg>
  );
}
