import type { Lang, Route } from "@/lib/content/types";
import { parseDurationHours, surfaceFromRoadCondition, type Surface } from "./model";

export interface ElevationBand {
  minM: number;
  maxM: number;
  rangeM: number;
}

export interface SeasonBand {
  startMonth: number;
  endMonth: number;
  months: number[];
  yearRound: boolean;
  note?: string;
}

export interface DashboardScales {
  distanceKm: number;
  durationHours: number;
  elevationM: number;
}

export interface DashboardModel {
  slug: string;
  difficulty: Route["difficulty"];
  distanceKm?: number;
  duration?: { min: number; max: number };
  elevation?: ElevationBand;
  elevationRaw?: string;
  surface?: Surface;
  roadRaw?: string;
  stops: number;
  season?: SeasonBand;
  seasonRaw?: string;
  fuel?: string;
  scales: DashboardScales;
}

const EN_MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

const MK_MONTHS: Record<string, number> = {
  јануари: 1, февруари: 2, март: 3, април: 4, мај: 5, јуни: 6,
  јули: 7, август: 8, септември: 9, октомври: 10, ноември: 11, декември: 12,
};

export function parseElevation(value: string | undefined): ElevationBand | null {
  if (!value) return null;
  const match = value.match(/(\d[\d,]*)\s*m\s*[-–]\s*(\d[\d,]*)\s*m/i)
    ?? value.match(/(\d[\d.,]*)\s*[–-]\s*(\d[\d.,]*)\s*м/i);
  if (!match) return null;
  const minM = Number(match[1].replace(/[.,]/g, ""));
  const maxM = Number(match[2].replace(/[.,]/g, ""));
  if (!Number.isFinite(minM) || !Number.isFinite(maxM) || maxM < minM) return null;
  return { minM, maxM, rangeM: maxM - minM };
}

function monthNumber(token: string): number | undefined {
  const key = token.trim().toLowerCase();
  return EN_MONTHS[key] ?? MK_MONTHS[key];
}

function monthsBetween(start: number, end: number): number[] {
  const months: number[] = [];
  let cursor = start;
  for (let i = 0; i < 12; i += 1) {
    months.push(cursor);
    if (cursor === end) break;
    cursor = cursor === 12 ? 1 : cursor + 1;
  }
  return months;
}

function seasonNote(value: string): string | undefined {
  const match = value.match(/\(([^)]+)\)/);
  return match?.[1]?.trim() || undefined;
}

export function parseSeason(value: string | undefined): SeasonBand | null {
  if (!value) return null;
  const note = seasonNote(value);
  if (/year-round|цела година/i.test(value)) {
    return { startMonth: 1, endMonth: 12, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], yearRound: true, note };
  }
  const match = value.match(/([A-Za-zА-Яа-яЃ-џ]+)\s+(?:to|до)\s+([A-Za-zА-Яа-яЃ-џ]+)/i);
  if (!match) return null;
  const startMonth = monthNumber(match[1]);
  const endMonth = monthNumber(match[2]);
  if (!startMonth || !endMonth) return null;
  return { startMonth, endMonth, months: monthsBetween(startMonth, endMonth), yearRound: false, note };
}

function roundUp(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}

export function computeScales(routes: Route[]): DashboardScales {
  let maxDistance = 0;
  let maxDuration = 0;
  let maxElevation = 0;
  for (const route of routes) {
    if (route.distanceKm && route.distanceKm > maxDistance) maxDistance = route.distanceKm;
    const durationText = route.t.en.durationText || route.t.mk.durationText;
    try {
      const duration = parseDurationHours(durationText);
      if (duration.max > maxDuration) maxDuration = duration.max;
    } catch {
      /* skip unparsed duration when building the scale */
    }
    const elevation = parseElevation(route.details.en.elevation) ?? parseElevation(route.details.mk.elevation);
    if (elevation && elevation.maxM > maxElevation) maxElevation = elevation.maxM;
  }
  return {
    distanceKm: Math.max(20, roundUp(maxDistance || 20, 20)),
    durationHours: Math.max(1, maxDuration || 1),
    elevationM: Math.max(200, roundUp(maxElevation || 200, 200)),
  };
}

function warn(slug: string, field: string, value: string) {
  if (import.meta.env.DEV) {
    console.warn(`[SoulRide] Unparsed ${field} on ${slug}: ${value}`);
  }
}

export function toDashboard(route: Route, lang: Lang, scales: DashboardScales): DashboardModel {
  const details = route.details[lang];
  const english = route.details.en;
  const elevationSource = english.elevation ?? details.elevation;
  const elevation = parseElevation(elevationSource) ?? parseElevation(details.elevation) ?? undefined;
  if (!elevation && elevationSource) warn(route.slug, "elevation", elevationSource);

  const seasonSource = english.bestSeason ?? details.bestSeason;
  const season = parseSeason(seasonSource) ?? parseSeason(details.bestSeason) ?? undefined;
  if (!season && (details.bestSeason || seasonSource)) warn(route.slug, "season", details.bestSeason ?? seasonSource ?? "");

  const roadSource = english.roadCondition ?? details.roadCondition;
  const surface = roadSource ? surfaceFromRoadCondition(roadSource) : undefined;

  let duration: { min: number; max: number } | undefined;
  const durationText = route.t[lang].durationText || route.t.en.durationText;
  if (durationText) {
    try {
      duration = parseDurationHours(durationText);
    } catch {
      warn(route.slug, "duration", durationText);
    }
  }

  return {
    slug: route.slug,
    difficulty: route.difficulty,
    distanceKm: route.distanceKm,
    duration,
    elevation,
    elevationRaw: elevation ? undefined : details.elevation,
    surface,
    roadRaw: surface ? undefined : details.roadCondition,
    stops: route.stops.length,
    season: season
      ? { ...season, note: seasonNote(details.bestSeason ?? "") ?? season.note }
      : undefined,
    seasonRaw: season ? undefined : details.bestSeason,
    fuel: details.fuelStops,
    scales,
  };
}

export function difficultyMeter(difficulty: Route["difficulty"]): { now: number; zone: 0 | 1 | 2 } {
  if (difficulty === "Easy") return { now: 1, zone: 0 };
  if (difficulty === "Moderate") return { now: 2, zone: 1 };
  return { now: 3, zone: 2 };
}

const MK_MONTHS_LONG = ["јануари", "февруари", "март", "април", "мај", "јуни", "јули", "август", "септември", "октомври", "ноември", "декември"];
const EN_MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MK_MONTHS_SHORT = ["јан", "фев", "мар", "апр", "мај", "јун", "јул", "авг", "сеп", "окт", "ное", "дек"];
const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function hasLocale(lang: Lang): boolean {
  const tag = lang === "mk" ? "mk-MK" : "en-GB";
  return Intl.DateTimeFormat.supportedLocalesOf([tag]).length > 0;
}

export function formatNumber(lang: Lang, value: number): string {
  if (lang === "mk" && !hasLocale("mk")) {
    return new Intl.NumberFormat("de-DE").format(value);
  }
  return new Intl.NumberFormat(lang === "mk" ? "mk-MK" : "en-GB").format(value);
}

export function monthName(lang: Lang, month: number, style: "long" | "short" = "long"): string {
  if (!hasLocale(lang)) {
    const table = lang === "mk" ? (style === "short" ? MK_MONTHS_SHORT : MK_MONTHS_LONG) : style === "short" ? EN_MONTHS_SHORT : EN_MONTHS_LONG;
    return table[month - 1];
  }
  return new Intl.DateTimeFormat(lang === "mk" ? "mk-MK" : "en-GB", { month: style }).format(new Date(Date.UTC(2026, month - 1, 1)));
}

export function monthInitial(lang: Lang, month: number): string {
  const name = monthName(lang, month, "short");
  return name.slice(0, 1).toLocaleUpperCase(lang === "mk" ? "mk-MK" : "en-GB");
}
