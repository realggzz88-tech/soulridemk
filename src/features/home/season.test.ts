import { describe, expect, it } from "vitest";
import { pickSeasonRoutes, RECOMMENDED_SLUGS } from "./season";
import { routes } from "@/data/routes";

const rows = routes.map((route, index) => ({
  slug: route.id,
  sortOrder: index,
  bestSeason: route.routeDetails.bestSeason,
}));

describe("home season picks", () => {
  it("fills winter months with two in-season tours and one coming soon", () => {
    const december = pickSeasonRoutes(rows, new Date("2026-12-19T12:00:00Z"));
    expect(december.inSeasonCount).toBe(2);
    expect(december.picks.map((pick) => pick.slug)).toEqual([
      "central-canyon-ride",
      "southern-winery-escape",
      "eastern-waterfalls-loop",
    ]);
    expect(december.picks[2]?.comingSoon).toBe(true);
  });

  it("uses the first three catalogue routes as the interim recommended list", () => {
    expect([...RECOMMENDED_SLUGS]).toEqual([
      "eastern-waterfalls-loop",
      "western-lakes-tour",
      "central-canyon-ride",
    ]);
  });
});
