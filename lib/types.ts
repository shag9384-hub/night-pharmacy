import type { Hours } from "./hours";

export type Pharmacy = {
  slug: string;
  code: string;
  name: string;
  sido: string;
  sidoFull: string;
  sidoSlug: string;
  sigungu: string;
  sigunguSlug: string;
  address: string;
  tel: string;
  telHref: string;
  lat: number | null;
  lng: number | null;
  hours: Hours;
  hoursKnown: boolean;
  night: boolean;
  lateEvening: boolean;
  lateNight: boolean;
  sunday: boolean;
  holiday: boolean;
  special: boolean;
  officialNight: boolean;
  latestClose: number | null;
  weekdayClose: number | null;
  detail: boolean;
  updated: string;
};

export type Sigungu = {
  name: string;
  slug: string;
  count: number;
  night: number;
  sunday: number;
  holiday: number;
  special: number;
  detail: number;
};

export type Region = {
  name: string;
  fullName: string;
  slug: string;
  count: number;
  night: number;
  sunday: number;
  holiday: number;
  special: number;
  detail: number;
  sigungu: Sigungu[];
};

export type Meta = {
  source: string;
  sourceUrl: string;
  nightListUrl: string;
  sourceDate: string;
  collectedAt: string;
  total: number;
  closed: number;
  detail: number;
  special: number;
  lateEvening: number;
  night: number;
  lateNight: number;
  sunday: number;
  holiday: number;
  officialNight: number;
  officialNightTotal: number;
  officialNightMatched: number;
  sidoCount: number;
  sigunguCount: number;
  withCoords: number;
  maxClose: number;
  crossCheck: { crawled_unique: number; grid_unique: number; note: string };
};
