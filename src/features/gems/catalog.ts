import { getSpots } from "@/lib/content";
import { staticContentSpots } from "@/lib/content/static";
import type { Spot } from "@/lib/content/types";

/** Pin used for the 150 m duplicate check. */
export interface SpotPin {
  id: string;
  title: string;
  lat: number;
  lng: number;
}

function toPin(spot: Spot): SpotPin {
  return {
    id: spot.slug,
    title: spot.t.en.title,
    lat: spot.lat,
    lng: spot.lng,
  };
}

/**
 * Immediate pins for the duplicate check. The static catalog matches what
 * `getSpots()` returns while the Supabase flag is off, so the form does not
 * wait on a network round-trip. `loadSpotPins()` replaces this list when the
 * data layer answers.
 */
let pins: SpotPin[] = staticContentSpots().map(toPin);

export function listSpotPins(): SpotPin[] {
  return pins;
}

/** Data-layer read. PR #3's `getSpots()` is the catalog once both branches land. */
export function loadSpotPins(): Promise<SpotPin[]> {
  return getSpots().then((page) => {
    pins = page.items.map(toPin);
    return pins;
  });
}
