#!/usr/bin/env python3
"""
E-Gen(중앙응급의료센터 응급의료포털) 약국 목록 수집 스크립트.

출처: https://e-gen.or.kr/egen/search_pharmacy.do (약국 찾기 > 지도)
방식: 페이지가 쓰는 공개 JSON 엔드포인트(/egen/retrieve_pharmacy_list.do)를
      지도와 같은 조건(중심 좌표 + 반경)으로 호출한다. 인증키 불필요.
      - 반경 최대 10km, 한 응답 최대 2,436건(서버 상한).
      - 상한에 닿은 지점은 반경을 줄여 9개 하위 지점으로 나눠 다시 조회한다.
      - 전국을 13km 격자로 훑고, 26km 격자 1차 탐색으로 바다 한가운데 지점은 건너뛴다.

결과: raw/items.jsonl (약국 1건당 1줄, EMOGCODE 기준 중복 제거)
      raw/manifest.jsonl (요청 1건당 1줄: 좌표, 반경, 응답 건수, 시각)
      raw/state.json (재개용 진행 상태)
"""
from __future__ import annotations

import json
import math
import os
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "raw")
HOSTS = ["https://e-gen.or.kr", "https://www.e-gen.or.kr"]
PATH = "/egen/retrieve_pharmacy_list.do"
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Referer": "https://e-gen.or.kr/egen/search_pharmacy.do",
    "X-Requested-With": "XMLHttpRequest",
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    "Accept": "application/json, text/javascript, */*; q=0.01",
    "Accept-Language": "ko-KR,ko;q=0.9",
}
CAP = 2436
SLEEP = 0.8          # 요청 사이 대기(초) — 서버 부담을 줄인다
LAT0, LAT1 = 33.00, 38.70
LON0, LON1 = 124.30, 131.30

lock = threading.Lock()
items: dict[str, dict] = {}
state: dict = {}
manifest_fh = None
items_fh = None
fail_streak = [0]


def km_lat(km: float) -> float:
    return km / 111.32


def km_lon(km: float, lat: float) -> float:
    return km / (111.32 * math.cos(math.radians(lat)))


def fetch(lat: float, lon: float, radius: int) -> list[dict] | None:
    data = urllib.parse.urlencode(
        {
            "lat": f"{lat:.5f}",
            "lon": f"{lon:.5f}",
            "emogdesc": "",
            "day": "",
            "silson24": "N",
            "holidayY": "",
            "radius": str(radius),
            "order": "distance",
            "currentPageNum": 1,
        }
    ).encode()
    for attempt in range(5):
        host = HOSTS[attempt % len(HOSTS)]
        try:
            req = urllib.request.Request(host + PATH, data=data, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=180) as r:
                body = r.read()
            lst = json.loads(body)["list"]
            fail_streak[0] = 0
            time.sleep(SLEEP)
            return lst
        except Exception as e:  # noqa: BLE001
            with lock:
                fail_streak[0] += 1
            print(f"  ! fail {lat:.4f},{lon:.4f} r{radius} try{attempt + 1}: {e}", flush=True)
            if fail_streak[0] >= 6:
                print("  ~ 6연속 실패 — 90초 대기", flush=True)
                time.sleep(90)
                with lock:
                    fail_streak[0] = 0
            else:
                time.sleep(4 + attempt * 6)
    return None


def record(lat: float, lon: float, radius: int, lst: list[dict]) -> None:
    now = time.strftime("%Y-%m-%dT%H:%M:%S")
    new = 0
    with lock:
        for it in lst:
            code = it.get("EMOGCODE")
            if not code:
                continue
            if code not in items:
                items[code] = it
                items_fh.write(json.dumps(it, ensure_ascii=False) + "\n")
                new += 1
        manifest_fh.write(
            json.dumps(
                {"lat": round(lat, 5), "lon": round(lon, 5), "radius": radius, "rows": len(lst), "new": new, "at": now},
                ensure_ascii=False,
            )
            + "\n"
        )
        manifest_fh.flush()
        items_fh.flush()


def subdiv_points(lat: float, lon: float, radius: int) -> tuple[int, list[tuple[float, float]]]:
    r2 = radius // 2
    off = r2
    pts = []
    for dy in (-off, 0, off):
        for dx in (-off, 0, off):
            pts.append((round(lat + km_lat(dy), 5), round(lon + km_lon(dx, lat), 5)))
    return r2, pts


def do_point(lat: float, lon: float, radius: int, depth: int = 0) -> None:
    lst = fetch(lat, lon, radius)
    if lst is None:
        return
    record(lat, lon, radius, lst)
    if len(lst) >= CAP and radius > 2 and depth < 3:
        r2, pts = subdiv_points(lat, lon, radius)
        for p in pts:
            do_point(p[0], p[1], r2, depth + 1)


def grid(step_km: float):
    lat = LAT0
    while lat <= LAT1:
        lon = LON0
        while lon <= LON1:
            yield round(lat, 5), round(lon, 5)
            lon += km_lon(step_km, lat)
        lat += km_lat(step_km)


def load_state():
    global state
    p = os.path.join(RAW, "state.json")
    if os.path.exists(p):
        state = json.load(open(p))
    state.setdefault("coarse", {})
    state.setdefault("fine", {})
    state.setdefault("coarse_done", False)
    state.setdefault("fine_done", False)


def save_state():
    with lock:
        tmp = os.path.join(RAW, "state.json.tmp")
        json.dump(state, open(tmp, "w"))
        os.replace(tmp, os.path.join(RAW, "state.json"))


def main() -> None:
    global manifest_fh, items_fh
    os.makedirs(RAW, exist_ok=True)
    load_state()
    items_path = os.path.join(RAW, "items.jsonl")
    if os.path.exists(items_path):
        for line in open(items_path):
            try:
                it = json.loads(line)
                items[it["EMOGCODE"]] = it
            except Exception:  # noqa: BLE001
                pass
    manifest_fh = open(os.path.join(RAW, "manifest.jsonl"), "a")
    items_fh = open(items_path, "a")
    budget = float(sys.argv[1]) if len(sys.argv) > 1 else 270.0
    t0 = time.time()

    def left() -> bool:
        return time.time() - t0 < budget

    if not state["coarse_done"]:
        all_pts = list(grid(26))
        todo = [(la, lo) for la, lo in all_pts if f"{la:.5f},{lo:.5f}" not in state["coarse"]]
        print(f"[coarse] todo {len(todo)} / {len(all_pts)}", flush=True)

        def one(p):
            la, lo = p
            lst = fetch(la, lo, 10)
            if lst is None:
                return
            record(la, lo, 10, lst)
            with lock:
                state["coarse"][f"{la:.5f},{lo:.5f}"] = len(lst)
            if len(lst) >= CAP:
                r2, pts = subdiv_points(la, lo, 10)
                for q in pts:
                    do_point(q[0], q[1], r2, 1)

        with ThreadPoolExecutor(2) as ex:
            futures = []
            for p in todo:
                if not left():
                    break
                futures.append(ex.submit(one, p))
                while len(futures) > 20:
                    futures.pop(0).result()
                    save_state()
            for f in futures:
                f.result()
        save_state()
        if len(state["coarse"]) >= len(all_pts):
            state["coarse_done"] = True
            save_state()
        print(f"[coarse] done {len(state['coarse'])} items={len(items)}", flush=True)

    if state["coarse_done"] and not state["fine_done"]:
        active = [(float(k.split(",")[0]), float(k.split(",")[1])) for k, v in state["coarse"].items() if v > 0]
        all_fine = list(grid(13))
        todo = [p for p in all_fine if f"{p[0]:.5f},{p[1]:.5f}" not in state["fine"]]
        print(f"[fine] todo {len(todo)} / {len(all_fine)} (active {len(active)})", flush=True)

        def is_near(la, lo) -> bool:
            for ala, alo in active:
                dy = (la - ala) * 111.32
                dx = (lo - alo) * 111.32 * math.cos(math.radians(la))
                if dy * dy + dx * dx <= 34 * 34:
                    return True
            return False

        def one2(p):
            la, lo = p
            if not is_near(la, lo):
                with lock:
                    state["fine"][f"{la:.5f},{lo:.5f}"] = -1
                print(f"  - skip sea {la:.2f},{lo:.2f}", flush=True)
                return
            do_point(la, lo, 10, 0)
            with lock:
                state["fine"][f"{la:.5f},{lo:.5f}"] = 0

        with ThreadPoolExecutor(2) as ex:
            futures = []
            for p in todo:
                if not left():
                    break
                futures.append(ex.submit(one2, p))
                while len(futures) > 20:
                    futures.pop(0).result()
                    save_state()
            for f in futures:
                f.result()
        save_state()
        if len(state["fine"]) >= len(all_fine):
            state["fine_done"] = True
            save_state()
        print(f"[fine] done {len(state['fine'])} items={len(items)}", flush=True)

    print(f"items={len(items)} elapsed={time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
