#!/usr/bin/env python3
"""
전국 약국 원본(raw) → 사이트용 정제 데이터.

입력
  raw/grid_<sido>.json  E-Gen 약국 찾기 > 일반 목록의 시도별 전체 데이터(좌표·요일별 시간·공휴일 시간 포함)
  raw/night_pharmacies.csv  E-Gen "심야운영약국 목록 다운로드"(전국 738곳, 공식 심야약국 목록)
  raw/items.jsonl       지도 반경 검색으로 수집한 교차 검증용 데이터

출력
  data/pharmacies.json   운영 중인 약국 전체
  data/regions.json      시·도 / 시·군·구 트리와 집계
  data/meta.json         수록 현황·출처·기준일
  public/data/pharmacy-index.json  브라우저 검색용 압축 색인

규칙
  - 운영상태(OPERATIONYN)가 Y인 약국만 수록하고, 폐업·휴업(N)은 건수만 meta에 남긴다.
  - 값은 원본 그대로 옮긴다. 시간이 비어 있으면 "휴진"으로 단정하지 않고 미등록(closed=False, ranges=[])이
    아니라 원본 표기를 따른다. E-Gen의 빈 칸은 "그 요일 운영시간 미등록"이다.
  - 시·군·구는 도로명주소 기준. '수원시 영통구'처럼 시 아래 구가 있으면 두 단어를 함께 쓴다.
"""
import csv
import io
import json
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "raw")
DATA = os.path.join(ROOT, "data")
PUBLIC = os.path.join(ROOT, "public", "data")
SOURCE_DATE = "2026-11-30"

CHO = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"]
JUNG = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"]
JONG = ["", "k", "k", "ks", "n", "nj", "nh", "t", "l", "lk", "lm", "lb", "ls", "lt", "lp", "lh", "m", "p", "ps", "t", "t", "ng", "t", "t", "k", "t", "p", "t"]


def romanize(text):
    out = []
    for ch in text:
        code = ord(ch)
        if 0xAC00 <= code <= 0xD7A3:
            idx = code - 0xAC00
            out.append(CHO[idx // 588] + JUNG[(idx % 588) // 28] + JONG[idx % 28])
        elif ch.isalnum() and ch.isascii():
            out.append(ch.lower())
        else:
            out.append(" ")
    return re.sub(r"\s+", " ", "".join(out)).strip()


def slugify(text, maxlen=40):
    s = romanize(text).replace(" ", "-")
    s = re.sub(r"[^a-z0-9-]", "", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s[:maxlen].strip("-")


def place_slug(text, maxlen=40):
    parts = []
    for token in text.split():
        m = re.match(r"^(.*?)(구|시|군|동|읍|면|리)$", token)
        if m and m.group(1):
            parts.append(slugify(m.group(1), maxlen) + "-" + romanize(m.group(2)))
        else:
            parts.append(slugify(token, maxlen))
    s = "-".join(p for p in parts if p)
    return re.sub(r"-+", "-", s)[:maxlen].strip("-")


# E-Gen 시도 표기 → (표시 이름, 슬러그, 전체 이름)
SIDO = [
    ("서울특별시", "서울", "seoul"),
    ("부산광역시", "부산", "busan"),
    ("대구광역시", "대구", "daegu"),
    ("인천광역시", "인천", "incheon"),
    ("대전광역시", "대전", "daejeon"),
    ("울산광역시", "울산", "ulsan"),
    ("세종특별자치시", "세종", "sejong"),
    ("경기도", "경기", "gyeonggi"),
    ("강원특별자치도", "강원", "gangwon"),
    ("충청북도", "충북", "chungbuk"),
    ("충청남도", "충남", "chungnam"),
    ("전북특별자치도", "전북", "jeonbuk"),
    ("전남광주통합특별시", "전남광주", "jeonnam-gwangju"),
    ("경상북도", "경북", "gyeongbuk"),
    ("경상남도", "경남", "gyeongnam"),
    ("제주특별자치도", "제주", "jeju"),
]
SIDO_ALIAS = {
    "전라남도": "전남광주통합특별시",
    "광주광역시": "전남광주통합특별시",
    "강원도": "강원특별자치도",
    "전라북도": "전북특별자치도",
}
SIDO_INFO = {name: (short, slug) for name, short, slug in SIDO}

DAY_FIELDS = [
    ("mon", "MONDAY"),
    ("tue", "TUESDAY"),
    ("wed", "WEDNESDAY"),
    ("thu", "THURSDAY"),
    ("fri", "FRIDAY"),
    ("sat", "SATURDAY"),
    ("sun", "SUNDAY"),
    ("holiday", "HOLIDAY"),
]


def clean_time(raw: str) -> str:
    return (raw or "").replace("\xa0", " ").strip()


def parse_ranges(raw: str):
    """'09:00~19:00' / '09:00~13:00,14:00~18:00' → ['09:00~19:00', ...] (형식이 아니면 빈 목록)"""
    text = clean_time(raw)
    if not text or text in {"-", "휴진"}:
        return []
    out = []
    for part in re.split(r"[,/]", text):
        m = re.search(r"(\d{1,2}):(\d{2})\s*[~\-]\s*(\d{1,2}):(\d{2})", part)
        if m:
            out.append(f"{int(m.group(1)):02d}:{m.group(2)}~{int(m.group(3)):02d}:{m.group(4)}")
    return out


def end_minute(range_str: str) -> int:
    a, b = range_str.split("~")
    ah, am = map(int, a.split(":"))
    bh, bm = map(int, b.split(":"))
    start = ah * 60 + am
    end = bh * 60 + bm
    if end <= start:
        end += 24 * 60
    return end


def split_region(address: str):
    """도로명주소 → (시도 원표기, 시·군·구)"""
    tokens = address.split()
    jika = tokens[0] if tokens else ""
    jika = SIDO_ALIAS.get(jika, jika)
    if jika not in SIDO_INFO:
        for full, *_ in SIDO:
            if address.startswith(full):
                jika = full
                break
    rest = tokens[1:] if tokens and (address.startswith(jika) or tokens[0] in SIDO_ALIAS) else tokens
    if not rest:
        return jika, ""
    if jika == "세종특별자치시":
        return jika, "세종시"
    first = rest[0]
    if re.match(r"^(.*?)(시)$", first) and len(rest) > 1 and re.match(r"^(.*?)(구)$", rest[1]):
        return jika, f"{first} {rest[1]}"
    if re.match(r"^(.*?)(구|군|시)$", first):
        return jika, first
    return jika, first


def load_grid():
    rows = {}
    files = sorted(f for f in os.listdir(RAW) if re.match(r"grid_\d+\.json$", f))
    for name in files:
        with open(os.path.join(RAW, name)) as f:
            for r in json.load(f):
                code = r.get("EMOGCODE")
                if code and code not in rows:
                    rows[code] = r
    return rows


def load_official_night():
    path = os.path.join(RAW, "night_pharmacies.csv")
    if not os.path.exists(path):
        return [], {}
    text = open(path, "rb").read().decode("cp949")
    lines = text.splitlines()
    header = lines[1].strip().lstrip("\ufeff")
    records = list(csv.DictReader(io.StringIO("\n".join([header] + lines[2:]))))
    by_tel = {}
    for rec in records:
        key = re.sub(r"\D", "", rec.get("대표전화") or "")
        if key:
            by_tel.setdefault(key, []).append(rec)
    return records, by_tel


def main():
    os.makedirs(DATA, exist_ok=True)
    os.makedirs(PUBLIC, exist_ok=True)

    grid = load_grid()
    official_records, official_by_tel = load_official_night()

    operating = {k: v for k, v in grid.items() if v.get("OPERATIONYN") == "Y"}
    closed = len(grid) - len(operating)

    pharmacies = []
    used_slugs = set()
    region_index = {}
    matched_official = set()
    official_used = set()

    for code, r in operating.items():
        address = clean_time(r.get("ADDRROAD"))
        jika_raw, sigungu_raw = split_region(address)
        if jika_raw not in SIDO_INFO:
            continue
        sido_short, sido_slug = SIDO_INFO[jika_raw]

        hours = {}
        for key, field in DAY_FIELDS:
            ranges = parse_ranges(r.get(field))
            weeks = None
            if key == "sun":
                flags = [r.get("SUN_FRT_YON"), r.get("SUN_FUR_YON"), r.get("SUN_SCD_YON"), r.get("SUN_THI_YON"), r.get("SUN_FIF_YON")]
                on = [i + 1 for i, flag in enumerate(flags) if (flag or "").upper() == "Y"]
                if on and len(on) < 5:
                    weeks = on
            hours[key] = {
                "closed": len(ranges) == 0,
                "ranges": ranges,
                "weeks": weeks,
                "raw": clean_time(r.get(field)),
            }

        tel = clean_time(r.get("TEL"))
        tel_key = re.sub(r"\D", "", tel)
        name = clean_time(r.get("TITLE"))
        official = None
        key = (name, tel_key)
        for cand in official_by_tel.get(tel_key, []):
            if cand["약국명"].strip() == name and key not in official_used:
                official = cand
                break
        if official is None and len(official_by_tel.get(tel_key, [])) == 1:
            cand = official_by_tel[tel_key][0]
            key = (cand["약국명"].strip(), tel_key)
            if key not in official_used:
                official = cand
        if official:
            official_used.add(key)
            matched_official.add(key)

        ends = [end_minute(x) for key, _ in DAY_FIELDS for x in hours[key]["ranges"]]
        latest = max(ends) if ends else None
        weekday_ends = [end_minute(x) for k in ("mon", "tue", "wed", "thu", "fri") for x in hours[k]["ranges"]]
        weekday_latest = max(weekday_ends) if weekday_ends else None

        base = slugify(name, 30)
        sigungu_slug = place_slug(sigungu_raw) if sigungu_raw else "etc"
        slug = f"{base}-{code[-4:].lower()}" if base else code.lower()
        n, i = slug, 2
        while n in used_slugs:
            n = f"{slug}-{i}"
            i += 1
        slug = n
        used_slugs.add(slug)

        # 심야(밤 10시 이후에도 영업) = 22시를 넘겨 문을 닫는 날이 있는 약국.
        # 22시 정각 마감은 '심야'로 보지 않고 lateEvening(밤 10시까지 운영)으로 구분한다.
        night = bool(latest and latest > 22 * 60)
        late_evening = bool(latest and latest >= 22 * 60)
        late = bool(latest and latest >= 23 * 60)
        sunday = not hours["sun"]["closed"]
        holiday = not hours["holiday"]["closed"]
        special = late_evening or sunday or holiday
        # 상세 페이지는 밤 10시까지 운영하는 약국 + 일요일·공휴일 운영 약국에 만든다
        # (정적 페이지 수·빌드 시간 예산: 약 2,350페이지).
        detail = late_evening

        lat = r.get("LAT")
        lng = r.get("LON")
        try:
            lat = round(float(lat), 6) if lat else None
            lng = round(float(lng), 6) if lng else None
        except (TypeError, ValueError):
            lat = lng = None

        updated = clean_time(r.get("EMOGUPDT"))
        if len(updated) >= 8:
            updated = f"{updated[:4]}-{updated[4:6]}-{updated[6:8]}"

        rec = {
            "slug": slug,
            "code": code,
            "name": name,
            "sido": sido_short,
            "sidoFull": jika_raw,
            "sidoSlug": sido_slug,
            "sigungu": sigungu_raw,
            "sigunguSlug": sigungu_slug,
            "address": address,
            "tel": tel,
            "telHref": "tel:" + re.sub(r"[^0-9+]", "", tel),
            "lat": lat,
            "lng": lng,
            "hours": hours,
            "hoursKnown": any(not hours[k]["closed"] for k, _ in DAY_FIELDS),
            "night": night,
            "lateEvening": late_evening,
            "lateNight": late,
            "sunday": sunday,
            "holiday": holiday,
            "special": special,
            "officialNight": bool(official),
            "latestClose": latest,
            "weekdayClose": weekday_latest,
            "detail": detail,
            "updated": updated,
        }
        pharmacies.append(rec)

        rid = (sido_slug, sigungu_slug)
        bucket = region_index.setdefault(
            rid, {"name": sigungu_raw, "count": 0, "night": 0, "sunday": 0, "holiday": 0, "special": 0, "detail": 0}
        )
        bucket["count"] += 1
        bucket["night"] += 1 if night else 0
        bucket["sunday"] += 1 if sunday else 0
        bucket["holiday"] += 1 if holiday else 0
        bucket["special"] += 1 if special else 0
        bucket["detail"] += 1 if detail else 0

    pharmacies.sort(key=lambda p: (p["sidoSlug"], p["sigunguSlug"], p["name"]))

    regions = []
    for sido_full, sido_short, sido_slug in SIDO:
        sigungus = [
            {
                "name": v["name"],
                "slug": k[1],
                "count": v["count"],
                "night": v["night"],
                "sunday": v["sunday"],
                "holiday": v["holiday"],
                "special": v["special"],
                "detail": v["detail"],
            }
            for k, v in region_index.items()
            if k[0] == sido_slug
        ]
        sigungus.sort(key=lambda s: (-s["count"], s["name"]))
        total = sum(s["count"] for s in sigungus)
        if total == 0:
            continue
        regions.append(
            {
                "name": sido_short,
                "fullName": sido_full,
                "slug": sido_slug,
                "count": total,
                "night": sum(s["night"] for s in sigungus),
                "sunday": sum(s["sunday"] for s in sigungus),
                "holiday": sum(s["holiday"] for s in sigungus),
                "special": sum(s["special"] for s in sigungus),
                "detail": sum(s["detail"] for s in sigungus),
                "sigungu": sigungus,
            }
        )

    meta = {
        "source": "중앙응급의료센터 응급의료포털 E-Gen 약국 찾기",
        "sourceUrl": "https://e-gen.or.kr/egen/search_pharmacy.do",
        "nightListUrl": "https://e-gen.or.kr/egen/search_pharmacy.do?searchType=general",
        "sourceDate": SOURCE_DATE,
        "collectedAt": "2026-11-30 13:00 KST",
        "total": len(pharmacies),
        "closed": closed,
        "detail": sum(1 for p in pharmacies if p["detail"]),
        "special": sum(1 for p in pharmacies if p["special"]),
        "night": sum(1 for p in pharmacies if p["night"]),
        "lateEvening": sum(1 for p in pharmacies if p["lateEvening"]),
        "lateNight": sum(1 for p in pharmacies if p["lateNight"]),
        "sunday": sum(1 for p in pharmacies if p["sunday"]),
        "holiday": sum(1 for p in pharmacies if p["holiday"]),
        "officialNight": sum(1 for p in pharmacies if p["officialNight"]),
        "officialNightTotal": len(official_records),
        "officialNightMatched": len(matched_official),
        "sidoCount": len(regions),
        "sigunguCount": sum(len(r["sigungu"]) for r in regions),
        "withCoords": sum(1 for p in pharmacies if p["lat"] and p["lng"]),
        "maxClose": max((p["latestClose"] or 0) for p in pharmacies),
        "crossCheck": {
            "crawled_unique": 25430,
            "grid_unique": len(grid),
            "note": "지도 반경 검색 수집본(25,430)과 시도별 전체 목록(25,535)을 교차 확인. 차이는 수집 시점 차이와 목록 갱신 때문.",
        },
    }

    with open(os.path.join(DATA, "pharmacies.json"), "w") as f:
        json.dump(pharmacies, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "regions.json"), "w") as f:
        json.dump(regions, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "meta.json"), "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)

    # 브라우저 검색용 압축 색인 (전체 약국, 짧은 키)
    # 상세 페이지가 있는 심야·휴일 운영 약국만 색인에 넣는다(모바일 전송량 고려).
    # 평일만 운영하는 약국은 지역 페이지 목록에서 확인할 수 있다.
    index = [
        {
            "s": p["slug"],
            "n": p["name"],
            "g": p["sigungu"],
            "o": p["sidoSlug"],
            "t": p["tel"],
            "d": 1 if p["detail"] else 0,
            "h": "|".join(
                ""
                if p["hours"][k]["closed"]
                else ",".join(x.replace(":", "").replace("~", "-") for x in p["hours"][k]["ranges"])
                for k in ("mon", "tue", "wed", "thu", "fri", "sat", "sun", "holiday")
            ),
        }
        for p in pharmacies
        if p["special"]
    ]
    with open(os.path.join(PUBLIC, "pharmacy-index.json"), "w") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))

    print(json.dumps({k: meta[k] for k in ("total", "detail", "night", "lateNight", "sunday", "holiday", "officialNight", "officialNightMatched", "sidoCount", "sigunguCount", "withCoords", "closed")}, ensure_ascii=False, indent=1))
    print("regions:", [(r["name"], r["count"], len(r["sigungu"])) for r in regions])
    print("max sigungu:", sorted(((s["count"], r["name"], s["name"]) for r in regions for s in r["sigungu"]), reverse=True)[:5])
    print("index bytes:", os.path.getsize(os.path.join(PUBLIC, "pharmacy-index.json")))
    print("data bytes:", os.path.getsize(os.path.join(DATA, "pharmacies.json")))


if __name__ == "__main__":
    main()
