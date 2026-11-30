import fs from "node:fs";
import path from "node:path";
import type { Meta, Pharmacy, Region, Sigungu } from "./types";

// 데이터 파일(약 2만 5천 건)은 타입 추론 비용이 너무 커서 JSON import 대신 파일로 읽습니다.
// 모든 페이지는 빌드 시점에 정적으로 생성되므로 런타임 파일 접근은 일어나지 않습니다.
function readJson<T>(name: string): T {
  const file = path.join(process.cwd(), "data", name);
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export const pharmacies = readJson<Pharmacy[]>("pharmacies.json");
export const regions = readJson<Region[]>("regions.json");
export const meta = readJson<Meta>("meta.json");

/** 상세 페이지가 만들어지는 약국 (심야·일요일·공휴일 운영) */
export const detailPharmacies = pharmacies.filter((p) => p.detail);

const bySlug = new Map(pharmacies.map((p) => [p.slug, p]));
const bySido = new Map<string, Pharmacy[]>();
for (const p of pharmacies) {
  const arr = bySido.get(p.sidoSlug);
  if (arr) arr.push(p);
  else bySido.set(p.sidoSlug, [p]);
}

export function getRegion(sidoSlug: string): Region | undefined {
  return regions.find((r) => r.slug === sidoSlug);
}

export function getSigungu(sidoSlug: string, sigunguSlug: string): { region: Region; sigungu: Sigungu } | undefined {
  const region = getRegion(sidoSlug);
  if (!region) return undefined;
  const sigungu = region.sigungu.find((s) => s.slug === sigunguSlug);
  if (!sigungu) return undefined;
  return { region, sigungu };
}

export function pharmaciesInSido(sidoSlug: string): Pharmacy[] {
  return bySido.get(sidoSlug) ?? [];
}

export function pharmaciesInSigungu(sidoSlug: string, sigunguSlug: string): Pharmacy[] {
  return (bySido.get(sidoSlug) ?? []).filter((p) => p.sigunguSlug === sigunguSlug);
}

export function getPharmacy(slug: string): Pharmacy | undefined {
  return bySlug.get(slug);
}

function distanceKm(a: Pharmacy, b: Pharmacy): number {
  if (!a.lat || !a.lng || !b.lat || !b.lng) return Number.POSITIVE_INFINITY;
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** 가까운 다른 약국 (좌표 기준, 같은 시·도) */
export function nearbyPharmacies(p: Pharmacy, limit = 4, specialOnly = true): Pharmacy[] {
  const pool = pharmaciesInSido(p.sidoSlug).filter((x) => x.slug !== p.slug && (!specialOnly || x.detail));
  return pool
    .map((x) => ({ x, d: distanceKm(p, x) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((v) => v.x);
}

export function distanceLabel(p: Pharmacy, other: Pharmacy): string | null {
  const d = distanceKm(p, other);
  if (!Number.isFinite(d)) return null;
  return d < 1 ? `${Math.round(d * 1000)}m` : `${d.toFixed(1)}km`;
}
