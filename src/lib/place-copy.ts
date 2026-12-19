import mkPlaces from "@/data/mk-places.json";
import { englishRouteFacts, mkRouteFacts, type RouteFacts } from "@/data/mk-route-facts";
import type { Spot } from "@/data/spots";
import type { Route } from "@/data/routes";

interface PlaceText {
  title: string;
  description: string;
  tagline: string;
  long: string;
  tips: string[];
}

const spots = mkPlaces.spots as Record<string, PlaceText>;
const routes = mkPlaces.routes as Record<string, PlaceText>;

function pick(table: Record<string, PlaceText>, id: string | undefined, lang: string, english: PlaceText): PlaceText {
  if (lang === "en" || !id || !table[id]) return english;
  return table[id];
}

export function spotText(id: string | undefined, lang: string, spot?: Pick<Spot, "title" | "description" | "poeticTagline" | "longDescription" | "riderTips"> | null): PlaceText {
  return pick(spots, id, lang, {
    title: spot?.title ?? "",
    description: spot?.description ?? "",
    tagline: spot?.poeticTagline ?? "",
    long: spot?.longDescription ?? "",
    tips: spot?.riderTips ?? [],
  });
}

export function routeText(id: string | undefined, lang: string, route?: Pick<Route, "title" | "description" | "poeticTagline" | "longDescription" | "riderTips"> | null): PlaceText {
  return pick(routes, id, lang, {
    title: route?.title ?? "",
    description: route?.description ?? "",
    tagline: route?.poeticTagline ?? "",
    long: route?.longDescription ?? "",
    tips: route?.riderTips ?? [],
  });
}

export function routeFacts(id: string | undefined, lang: string, route: Route): RouteFacts {
  if (lang !== "en" && id && mkRouteFacts[id]) return mkRouteFacts[id];
  return englishRouteFacts(route);
}
