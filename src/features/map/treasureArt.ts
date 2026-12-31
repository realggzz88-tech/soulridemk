import { projectPoint } from "./macedonia-paths";

export const RANGES = [
  { id: "shar", lat: 42.0, lng: 20.8, mk: "Шар Планина", en: "Šar Mountains" },
  { id: "korab", lat: 41.7906, lng: 20.5467, mk: "Кораб", en: "Korab" },
  { id: "bistra", lat: 41.62, lng: 20.58, mk: "Бистра", en: "Bistra" },
  { id: "pelister", lat: 41.02, lng: 21.2, mk: "Пелистер", en: "Pelister" },
] as const;

export const LAKE_LABELS = [
  { id: "ohrid", lat: 41.03, lng: 20.72, mk: "Охрид", en: "Ohrid" },
  { id: "prespa", lat: 40.95, lng: 20.98, mk: "Преспа", en: "Prespa" },
  { id: "dojran", lat: 41.21, lng: 22.74, mk: "Дојран", en: "Dojran" },
] as const;

export function rangeMarks(lang: string) {
  return RANGES.map((range) => ({ ...range, label: lang === "en" ? range.en : range.mk, ...projectPoint(range.lat, range.lng) }));
}

export function lakeMarks(lang: string) {
  return LAKE_LABELS.map((lake) => ({ ...lake, label: lang === "en" ? lake.en : lake.mk, ...projectPoint(lake.lat, lake.lng) }));
}
