import areasDoc from "@/data/protected-areas.json";
import { listSpotPins, type SpotPin } from "./catalog";

export type ZoneKind = "ok" | "protected" | "strict";

export interface Zone {
  id: string;
  kind: Exclude<ZoneKind, "ok">;
  nameMk: string;
  nameEn: string;
}

interface AreaFile {
  source: string;
  areas: Array<{
    id: string;
    kind: "strict" | "protected";
    nameMk: string;
    nameEn: string;
    geometry: { type: "MultiPolygon"; coordinates: number[][][][] };
  }>;
}

const areas = (areasDoc as AreaFile).areas;

/** OpenStreetMap contributors, ODbL, via the public Nominatim polygon API. */
export const PROTECTED_AREA_SOURCE = (areasDoc as AreaFile).source;

function ringContains(lng: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const crosses = yi > lat !== yj > lat;
    if (!crosses) continue;
    const x = ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (lng < x) inside = !inside;
  }
  return inside;
}

export function zoneAt(lat: number, lng: number): Zone | null {
  let found: Zone | null = null;
  for (const area of areas) {
    const hit = area.geometry.coordinates.some((polygon) => ringContains(lng, lat, polygon[0]));
    if (!hit) continue;
    const zone: Zone = { id: area.id, kind: area.kind, nameMk: area.nameMk, nameEn: area.nameEn };
    if (zone.kind === "strict") return zone;
    found = zone;
  }
  return found;
}

export function distanceMeters(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = 6371000;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const lat1 = (aLat * Math.PI) / 180;
  const lat2 = (bLat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(h)));
}

export interface NearbySpot {
  spot: SpotPin;
  meters: number;
}

export function nearestSpot(lat: number, lng: number, pins: SpotPin[] = listSpotPins(), within = 150): NearbySpot | null {
  let best: NearbySpot | null = null;
  for (const spot of pins) {
    const meters = distanceMeters(lat, lng, spot.lat, spot.lng);
    if (!best || meters < best.meters) best = { spot, meters };
  }
  if (!best || best.meters > within) return null;
  return best;
}
