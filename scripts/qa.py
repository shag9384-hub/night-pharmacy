#!/usr/bin/env python3
"""로컬 빌드 검수: 모바일 390x844 / 데스크톱 1440x900 렌더링·가로 오버플로·콘솔 에러 확인."""
import json
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("QA_BASE", "http://localhost:3007")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "qa")
os.makedirs(OUT, exist_ok=True)

VIEWPORTS = [("mobile", 390, 844), ("desktop", 1440, 900)]


def find_overflow(page):
    return page.evaluate(
        """() => {
      const w = document.documentElement.clientWidth;
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        if (r.right > w + 1 || r.left < -1) {
          bad.push({tag: el.tagName, cls: (el.className||'').toString().slice(0,60), left: Math.round(r.left), right: Math.round(r.right)});
        }
      }
      return {clientWidth: w, scrollWidth: document.documentElement.scrollWidth, offenders: bad.slice(0, 6)};
    }"""
    )


def main():
    urls = sys.argv[1:] or ["/"]
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        for name, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, locale="ko-KR")
            for path in urls:
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
                page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
                page.on("response", lambda r: errors.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)
                resp = page.goto(BASE + path, wait_until="load", timeout=60000)
                page.wait_for_timeout(900)
                info = find_overflow(page)
                slug = path.strip("/").replace("/", "_") or "home"
                shot = os.path.join(OUT, f"{name}_{slug}.png")
                page.screenshot(path=shot, full_page=True)
                report.append(
                    {
                        "viewport": name,
                        "path": path,
                        "status": resp.status if resp else None,
                        "scrollWidth": info["scrollWidth"],
                        "clientWidth": info["clientWidth"],
                        "overflow": info["scrollWidth"] > info["clientWidth"],
                        "offenders": info["offenders"],
                        "errors": errors[:5],
                        "shot": shot,
                    }
                )
                print(json.dumps(report[-1], ensure_ascii=False), flush=True)
                page.close()
            ctx.close()
        browser.close()
    print("DONE", len(report), flush=True)


if __name__ == "__main__":
    main()
