import { describe, expect, it } from "vitest";
import { staticContentRoutes } from "@/lib/content/static";
import { computeScales, parseElevation, parseSeason, toDashboard } from "./dashboard";

const expected = {
  "eastern-waterfalls-loop": { distanceKm: 85, duration: { min: 4, max: 5 }, elevation: { minM: 400, maxM: 1200, rangeM: 800 }, difficulty: "Moderate", surface: "mixed", stops: 3, months: [4, 5, 6, 7, 8, 9, 10] },
  "western-lakes-tour": { distanceKm: 120, duration: { min: 5, max: 6 }, elevation: { minM: 695, maxM: 1568, rangeM: 873 }, difficulty: "Challenging", surface: "mixed", stops: 3, months: [5, 6, 7, 8, 9] },
  "central-canyon-ride": { distanceKm: 140, duration: { min: 6, max: 7 }, elevation: { minM: 300, maxM: 850, rangeM: 550 }, difficulty: "Moderate", surface: "asphalt", stops: 2, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  "northern-mountain-pass": { distanceKm: 95, duration: { min: 4, max: 5 }, elevation: { minM: 1200, maxM: 1800, rangeM: 600 }, difficulty: "Challenging", surface: "asphalt", stops: 2, months: [6, 7, 8, 9] },
  "southern-winery-escape": { distanceKm: 70, duration: { min: 3, max: 4 }, elevation: { minM: 150, maxM: 450, rangeM: 300 }, difficulty: "Easy", surface: "asphalt", stops: 2, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  "pelister-peaks-hike": { distanceKm: 80, duration: { min: 5, max: 6 }, elevation: { minM: 600, maxM: 2200, rangeM: 1600 }, difficulty: "Moderate", surface: "mixed", stops: 2, months: [6, 7, 8, 9, 10] },
  "prespa-hidden-shores": { distanceKm: 65, duration: { min: 4, max: 5 }, elevation: { minM: 850, maxM: 1050, rangeM: 200 }, difficulty: "Moderate", surface: "asphalt", stops: 2, months: [4, 5, 6, 7, 8, 9, 10] },
} as const;

describe("route dashboard parsers", () => {
  const routes = staticContentRoutes();
  const scales = computeScales(routes);

  it("derives scales from the published list", () => {
    expect(scales).toEqual({ distanceKm: 140, durationHours: 7, elevationM: 2200 });
  });

  it("matches the verified values for all 7 routes", () => {
    expect(routes).toHaveLength(7);
    for (const route of routes) {
      const row = expected[route.slug as keyof typeof expected];
      const dash = toDashboard(route, "mk", scales);
      expect(dash.distanceKm, route.slug).toBe(row.distanceKm);
      expect(dash.duration, route.slug).toEqual(row.duration);
      expect(dash.elevation, route.slug).toEqual(row.elevation);
      expect(dash.difficulty, route.slug).toBe(row.difficulty);
      expect(dash.surface, route.slug).toBe(row.surface);
      expect(dash.stops, route.slug).toBe(row.stops);
      expect(dash.season?.months, route.slug).toEqual([...row.months]);
      expect(dash.fuel, route.slug).toBe(route.details.mk.fuelStops);
      expect(dash.fuel, route.slug).toMatch(/[А-Яа-яЃ-џ]/);
    }
  });

  it("hides a tile when the source string cannot be parsed", () => {
    expect(parseElevation("gentle hills")).toBeNull();
    expect(parseSeason("when the road is dry")).toBeNull();
  });
});
