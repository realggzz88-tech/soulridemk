import { describe, expect, it } from "vitest";
import { spots } from "@/data/spots";
import { MAP_HEIGHT, MAP_WIDTH, projectPoint } from "./macedonia-paths";

describe("physical map projection", () => {
  it("places every published spot inside the map viewBox", () => {
    for (const spot of spots) {
      const point = projectPoint(spot.coordinates.lat, spot.coordinates.lng);
      expect(point.x, spot.id).toBeGreaterThan(0);
      expect(point.x, spot.id).toBeLessThan(MAP_WIDTH);
      expect(point.y, spot.id).toBeGreaterThan(0);
      expect(point.y, spot.id).toBeLessThan(MAP_HEIGHT);
    }
  });

  it("keeps the five QA places in the expected corners", () => {
    const ohrid = projectPoint(41.11, 20.8);
    const dojran = projectPoint(41.18, 22.72);
    const kokino = projectPoint(42.26, 21.95);
    const matka = projectPoint(41.95, 21.3);
    const pelister = projectPoint(41.0, 21.19);
    expect(ohrid.x).toBeLessThan(dojran.x);
    expect(kokino.y).toBeLessThan(pelister.y);
    expect(matka.y).toBeLessThan(ohrid.y);
  });
});
