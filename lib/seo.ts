import type { Pharmacy } from "./types";
import { absUrl } from "./site";
import { parseRange, formatHM, type DayKey } from "./hours";

const SCHEMA_DAY: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
  holiday: "PublicHolidays",
};

export function pharmacyJsonLd(p: Pharmacy) {
  const spec: Record<string, unknown>[] = [];
  (Object.keys(SCHEMA_DAY) as DayKey[]).forEach((key) => {
    const e = p.hours[key];
    if (!e || e.closed) return;
    for (const r of e.ranges) {
      const [start, end] = parseRange(r);
      spec.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${SCHEMA_DAY[key]}`,
        opens: formatHM(start),
        closes: formatHM(end),
      });
    }
  });

  return {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    "@id": absUrl(`/pharmacy/${p.slug}#pharmacy`),
    name: p.name,
    url: absUrl(`/pharmacy/${p.slug}`),
    telephone: p.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: p.address,
      addressLocality: p.sigungu,
      addressRegion: p.sidoFull,
      addressCountry: "KR",
    },
    ...(p.lat && p.lng ? { geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } } : {}),
    ...(spec.length ? { openingHoursSpecification: spec } : {}),
    areaServed: `${p.sido} ${p.sigungu}`,
    description: `${p.sido} ${p.sigungu}의 약국. ${p.night ? "심야 운영. " : ""}${p.sunday ? "일요일 운영. " : ""}${p.holiday ? "공휴일 운영." : ""}`.trim(),
  };
}
