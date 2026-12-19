import { getRoutes } from "@/lib/content";
import { staticContentRoutes } from "@/lib/content/static";
import { toRouteListItem, type RouteListItem } from "./model";

/**
 * Thin read for the routes list.
 *
 * `stage2/data-layer` owns `getRoutes()`. The list UI stays on `RouteListItem`.
 * Do not import `@/data` from the list components.
 */
function toList(routes: Awaited<ReturnType<typeof getRoutes>>): RouteListItem[] {
  return routes.map((route, order) =>
    toRouteListItem(
      {
        id: route.slug,
        region: route.region,
        difficulty: route.difficulty,
        duration: route.t.en.durationText,
        distance:
          route.distanceKm == null
            ? ""
            : `~${Number.isInteger(route.distanceKm) ? route.distanceKm : route.distanceKm} km`,
        spotIds: route.stops.map((stop) => stop.spotSlug),
        routeDetails: { roadCondition: route.details.en.roadCondition ?? "" },
      },
      order,
    ),
  );
}

export function bundledRouteList(): RouteListItem[] {
  return toList(staticContentRoutes());
}

export async function loadRouteList(): Promise<RouteListItem[]> {
  return toList(await getRoutes());
}
