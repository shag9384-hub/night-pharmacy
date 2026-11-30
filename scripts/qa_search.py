#!/usr/bin/env python3
"""홈 검색 위젯 동작 확인(색인 로드·검색·필터) + 스크린샷."""
import json
import os

from playwright.sync_api import sync_playwright

BASE = os.environ.get("QA_BASE", "http://localhost:3007")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "qa")
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + "/", wait_until="load", timeout=60000)
    page.wait_for_timeout(4000)

    header = page.inner_text("section[aria-label='약국 검색']")
    first_line = [l for l in header.split("\n") if "지금 영업 중" in l]
    print("HEADER:", first_line[:1])

    # 기본(지금 영업 중) 목록 노출 확인
    items = page.locator("section[aria-label='약국 검색'] ul li")
    print("open-only items:", items.count())

    # 검색어 입력
    page.fill("#search-input", "강남")
    page.wait_for_timeout(500)
    body = page.inner_text("section[aria-label='약국 검색']")
    print("after search '강남':", [l for l in body.split("\n") if l.endswith("곳")][:2])

    # 심야 필터 + 검색어 해제
    page.fill("#search-input", "")
    page.get_by_label("심야(22시~)").check()
    page.get_by_label("지금 영업 중").uncheck()
    page.wait_for_timeout(500)
    body = page.inner_text("section[aria-label='약국 검색']")
    print("night filter:", [l for l in body.split("\n") if l.endswith("곳")][:2])
    print("night sample:", body.split("\n")[0:0] or [l for l in body.split("\n") if "까지" in l][:3])

    page.screenshot(path=os.path.join(OUT, "mobile_search_night.png"), full_page=False)

    # 일요일·공휴일 필터
    page.get_by_label("심야(22시~)").uncheck()
    page.get_by_label("일요일·공휴일").check()
    page.wait_for_timeout(500)
    body = page.inner_text("section[aria-label='약국 검색']")
    print("holiday filter:", [l for l in body.split("\n") if l.endswith("곳")][:2])

    print("page errors:", errors[:3])
    b.close()
