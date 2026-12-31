import { bundledRoute, staticContentRoutes, staticContentSpots } from "@/lib/content/static";
import { useLang } from "@/features/shell/lang";
import { routeText } from "@/lib/place-copy";
import { usePhrase } from "@/locales/phrase";
import { PhysicalMap, type MapPin, type MapTwine } from "@/features/map/PhysicalMap";

export function RouteMapPanel({
  className = "",
  selectedId,
}: {
  className?: string;
  selectedId?: string | null;
}) {
  const t = usePhrase();
  const { lang } = useLang();
  const routes = staticContentRoutes();
  const spots = staticContentSpots();

  const pins: MapPin[] = routes.flatMap((route) => {
    const endSlug = route.stops[route.stops.length - 1]?.spotSlug;
    const start = spots.find((spot) => spot.slug === endSlug);
    if (!start) return [];
    const title = routeText(route.slug, lang, bundledRoute(route)).title;
    return [
      {
        id: route.slug,
        lat: start.lat,
        lng: start.lng,
        label: title,
        href: `/routes/${route.slug}`,
        selected: selectedId === route.slug,
        brass: true,
      },
    ];
  });

  const twine: MapTwine[] = routes.map((route) => ({
    id: route.slug,
    points: route.stops.flatMap((stop) => {
      const spot = spots.find((item) => item.slug === stop.spotSlug);
      return spot ? [{ lat: spot.lat, lng: spot.lng }] : [];
    }),
  }));

  return (
    <aside className={`leather-frame sticky top-[7.5rem] ${className}`} aria-label={t("map.routesAria")}>
      <PhysicalMap
        pins={pins}
        twine={twine}
        label={t("map.countryAria")}
        attribution={t("map.osmCredit")}
        linkedPlacesLabel={t("map.linkedPlaces")}
        places={routes.map((route) => ({
          id: route.slug,
          href: `/routes/${route.slug}`,
          label: routeText(route.slug, lang, bundledRoute(route)).title,
        }))}
      />
    </aside>
  );
}
