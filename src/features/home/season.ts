import { parseSeason } from "@/features/routes/dashboard";

export interface SeasonRoute {
  slug: string;
  sortOrder: number;
  bestSeason: string;
}

export interface SeasonPick {
  slug: string;
  comingSoon: boolean;
}

function monthNow(date = new Date()): number {
  return date.getMonth() + 1;
}

function monthsUntilStart(startMonth: number, current: number): number {
  return (startMonth - current + 12) % 12;
}

export function pickSeasonRoutes(routes: SeasonRoute[], date = new Date()): {
  picks: SeasonPick[];
  inSeasonCount: number;
  winterNote: boolean;
} {
  const current = monthNow(date);
  const parsed = routes.map((route) => ({
    ...route,
    season: parseSeason(route.bestSeason),
  }));

  const inSeason = parsed.filter((route) => route.season?.months.includes(current));
  const seasonal = inSeason.filter((route) => !route.season?.yearRound);
  const yearRound = inSeason.filter((route) => route.season?.yearRound);

  const fresh = seasonal.filter((route) => {
    const start = route.season?.startMonth ?? 0;
    const last = start === 1 ? 12 : start - 1;
    return start === current || last === current;
  });
  const restSeasonal = seasonal.filter((route) => !fresh.includes(route));

  const ranked = [...fresh, ...restSeasonal, ...yearRound].sort((a, b) => {
    const aFresh = fresh.includes(a) ? 0 : restSeasonal.includes(a) ? 1 : 2;
    const bFresh = fresh.includes(b) ? 0 : restSeasonal.includes(b) ? 1 : 2;
    if (aFresh !== bFresh) return aFresh - bFresh;
    return a.sortOrder - b.sortOrder;
  });

  const picks: SeasonPick[] = ranked.slice(0, 3).map((route) => ({ slug: route.slug, comingSoon: false }));
  if (picks.length < 3) {
    const upcoming = parsed
      .filter((route) => !picks.some((pick) => pick.slug === route.slug) && route.season && !route.season.months.includes(current))
      .sort((a, b) => {
        const aWait = monthsUntilStart(a.season?.startMonth ?? 12, current);
        const bWait = monthsUntilStart(b.season?.startMonth ?? 12, current);
        if (aWait !== bWait) return aWait - bWait;
        return a.sortOrder - b.sortOrder;
      });
    for (const route of upcoming) {
      if (picks.length >= 3) break;
      picks.push({ slug: route.slug, comingSoon: true });
    }
  }

  return {
    picks,
    inSeasonCount: inSeason.length,
    winterNote: inSeason.length < 3,
  };
}

export const RECOMMENDED_SLUGS = [
  "eastern-waterfalls-loop",
  "western-lakes-tour",
  "central-canyon-ride",
] as const;
