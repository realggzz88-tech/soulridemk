import { spots } from "@/data/spots";
import { bundledRoute, staticContentRoutes } from "@/lib/content/static";
import { useLang } from "@/features/shell/lang";
import { routeText, spotText } from "@/lib/place-copy";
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

  const pins: MapPin[] = routes.flatMap((route) => {
    const title = routeText(route.slug, lang, bundledRoute(route)).title;
    const end = route.stops[route.stops.length - 1];
    const spot = spots.find((item) => item.id === end?.spotSlug);
    if (!spot) return [];
    return [
      {
        id: route.slug,
        lat: spot.coordinates.lat,
        lng: spot.coordinates.lng,
        label: spotText(spot.id, lang, spot).title,
        href: `/routes/${route.slug}`,
        selected: selectedId === route.slug,
        brass: true,
      },
    ];
  });

  const twine: MapTwine[] = routes.map((route) => ({
    id: route.slug,
    points: route.stops.flatMap((stop) => {
      const spot = spots.find((item) => item.id === stop.spotSlug);
      return spot ? [{ lat: spot.coordinates.lat, lng: spot.coordinates.lng }] : [];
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
