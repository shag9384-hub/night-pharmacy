#!/usr/bin/env python3
"""
E-Gen 약국 찾기 > 일반 목록의 그리드 데이터(시도 단위 전체)를 내려받는다.

출처: https://e-gen.or.kr/egen/search_pharmacy.do?searchType=general
방식: 페이지 그리드가 호출하는 /egen/retrieve_pharmacy_list_grid.do 에
      시도 코드만 바꿔 요청한다(인증키 불필요). 응답 1건이 그 시도 전체 약국.

결과: raw/grid_<sidoCode>.json
"""
import json
import os
import time
import urllib.parse
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "raw")
HOST = "https://e-gen.or.kr"
URL = HOST + "/egen/retrieve_pharmacy_list_grid.do"
H = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Referer": HOST + "/egen/search_pharmacy.do",
    "X-Requested-With": "XMLHttpRequest",
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    "Accept": "application/json, text/javascript, */*; q=0.01",
}

SIDO = {
    "11": "서울특별시",
    "26": "부산광역시",
    "27": "대구광역시",
    "28": "인천광역시",
    "30": "대전광역시",
    "31": "울산광역시",
    "36": "세종특별자치시",
    "41": "경기도",
    "51": "강원특별자치도",
    "43": "충청북도",
    "44": "충청남도",
    "52": "전북특별자치도",
    "12": "전남광주통합특별시",
    "47": "경상북도",
    "48": "경상남도",
    "50": "제주특별자치도",
}


def fetch(code: str) -> list[dict]:
    data = urllib.parse.urlencode(
        {
            "sidoCode": code,
            "gugunCode": "",
            "dongCode": "",
            "addrroad": "",
            "jusoType": "addrroad",
            "day": "",
            "emogdesc": "",
            "silson24": "",
            "currentPageNum": 1,
            "pageSize": 10,
        }
    ).encode()
    for attempt in range(4):
        try:
            req = urllib.request.Request(URL, data=data, headers=H)
            with urllib.request.urlopen(req, timeout=300) as r:
                body = r.read()
            rows = json.loads(body)
            if isinstance(rows, list):
                return rows
            raise ValueError("unexpected shape")
        except Exception as e:  # noqa: BLE001
            print(f"  ! {code} try{attempt + 1}: {e}", flush=True)
            time.sleep(5 + attempt * 5)
    return []


def main() -> None:
    os.makedirs(RAW, exist_ok=True)
    total = 0
    for code, name in SIDO.items():
        rows = fetch(code)
        with open(os.path.join(RAW, f"grid_{code}.json"), "w") as f:
            json.dump(rows, f, ensure_ascii=False)
        total += len(rows)
        print(f"{code} {name}: {len(rows)} (누적 {total})", flush=True)
        time.sleep(2)
    print(f"total {total}")


if __name__ == "__main__":
    main()
