import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase, supabaseConfigured } from "@/integrations/supabase/client";
import { useLang } from "@/features/shell/lang";
import { useUiRoutes, useUiSpots } from "@/lib/content";
import { routeFacts, routeText, spotText } from "@/lib/place-copy";
import { PhysicalMap, type MapPin, type MapTwine } from "@/features/map/PhysicalMap";
import { fill } from "@/locales/interface";
import { usePhrase } from "@/locales/phrase";
import { PassportBook } from "@/features/vintage/PassportBook";
import { CompassDivider } from "@/features/vintage/CompassRose";
import { CompassRose } from "@/features/vintage/CompassRose";
import { Stamp } from "@/features/vintage/Stamp";
import JourneyPlanner from "@/components/JourneyPlanner";
import { RouteTicket } from "./RouteTicket";
import { pickSeasonRoutes, RECOMMENDED_SLUGS } from "./season";

const ROOM_SEED = [
  { name: "Motorbike Riders", motif: "road" },
  { name: "Offroaders", motif: "pines" },
  { name: "Explorers", motif: "compass" },
  { name: "Scenic Drivers", motif: "lake" },
  { name: "Hikers & Wanderers", motif: "forest" },
] as const;

function PatchMotif({ motif }: { motif: (typeof ROOM_SEED)[number]["motif"] }) {
  if (motif === "compass") {
    return <CompassRose size={36} />;
  }
  if (motif === "lake") {
    return (
      <svg aria-hidden="true" width="40" height="28" viewBox="0 0 40 28">
        <path d="M2 20 C10 10, 18 24, 28 14 C32 10, 36 16, 38 18" fill="none" stroke="#C9A66B" strokeWidth="2" />
        <path d="M4 24 H36" stroke="#35B6A5" strokeWidth="2" />
      </svg>
    );
  }
  if (motif === "road") {
    return (
      <svg aria-hidden="true" width="40" height="28" viewBox="0 0 40 28">
        <path d="M4 24 C12 24, 10 8, 22 8 C30 8, 28 20, 36 18" fill="none" stroke="#C9A66B" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" width="40" height="28" viewBox="0 0 40 28">
      <path d="M10 24 L16 8 L22 24 Z" fill="none" stroke="#C9A66B" strokeWidth="2" />
      <path d="M20 24 L26 10 L32 24 Z" fill="none" stroke="#C9A66B" strokeWidth="2" />
    </svg>
  );
}

export function HomeSections() {
  const t = usePhrase();
  const { lang } = useLang();
  const { user } = useAuth();
  const routes = useUiRoutes();
  const spots = useUiSpots();
  const [rooms, setRooms] = useState<Array<{ name: string; motif: (typeof ROOM_SEED)[number]["motif"] }>>([...ROOM_SEED]);
  const [builderOpen, setBuilderOpen] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured || typeof supabase.from !== "function") return;
    let cancelled = false;
    void Promise.resolve(
      supabase.from("chat_rooms").select("name"),
    )
      .then(({ data, error }) => {
        if (cancelled || error || !data?.length) return;
        const next = ROOM_SEED.filter((room) => data.some((row) => row.name === room.name));
        if (next.length) setRooms(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const season = useMemo(() => {
    const rows = routes.map((route, index) => ({
      slug: route.id,
      sortOrder: index,
      bestSeason: route.routeDetails.bestSeason,
    }));
    return pickSeasonRoutes(rows);
  }, [routes]);

  const comboRoutes = routes.slice(0, 3);
  const builderPins: MapPin[] = [...new Set(routes.flatMap((route) => route.spotIds))].flatMap((id) => {
    const spot = spots.find((item) => item.id === id);
    if (!spot) return [];
    return [
      {
        id,
        lat: spot.coordinates.lat,
        lng: spot.coordinates.lng,
        label: spotText(id, lang, spot).title,
        href: `/spots/${id}`,
      },
    ];
  });
  const builderTwine: MapTwine[] = routes.map((route) => ({
    id: route.id,
    points: route.spotIds.flatMap((id) => {
      const spot = spots.find((item) => item.id === id);
      return spot ? [{ lat: spot.coordinates.lat, lng: spot.coordinates.lng }] : [];
    }),
  }));

  return (
    <div className="home-vintage">
      <CompassDivider />

      <section className="vintage-section" aria-labelledby="passport-heading">
        <div className="mx-auto grid max-w-content items-center gap-8 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <PassportBook />
          </div>
          <div className="lg:col-span-7">
            <h2 id="passport-heading" className="vintage-h2">
              {t("home.passportTitle")}
            </h2>
            <div className="mt-4">
              <Stamp hidden>{t("home.passportStamp")}</Stamp>
            </div>
            <p className="vintage-body mt-4 max-w-xl" style={{ color: "hsl(var(--parchment-text))" }}>
              {t("home.passportBody")}
            </p>
            <Link to={user ? "/profile#passport" : "/signup"} className="btn-ember mt-6">
              {user ? t("hero.passport") : t("home.claimPassport")}
            </Link>
          </div>
        </div>
      </section>

      <CompassDivider />

      <section className="vintage-section" aria-labelledby="communities-heading">
        <div className="mx-auto max-w-content">
          <h2 id="communities-heading" className="vintage-h2">
            {t("home.communitiesTitle")}
          </h2>
          <p className="vintage-body mt-3 max-w-xl" style={{ color: "hsl(var(--muted-foreground))" }}>
            {t("home.communitiesBody")}
          </p>
          <ul className="mt-6 flex snap-x gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible xl:grid-cols-5">
            {rooms.map((room) => (
              <li key={room.name} className="w-[140px] shrink-0 snap-start md:w-auto">
                <Link
                  to={`/chat?room=${encodeURIComponent(room.name)}`}
                  className="leather-panel club-patch grain flex min-h-[140px] flex-col items-center justify-center gap-3 px-3 py-4 text-center no-underline"
                >
                  <span className="rivet left-1/2 top-2 -translate-x-1/2" aria-hidden="true" />
                  <PatchMotif motif={room.motif} />
                  <span className="font-stamp text-sm uppercase tracking-[0.08em] text-parchment">
                    {t(`rooms.${room.motif === "road" ? "motorbike" : room.motif === "pines" ? "offroad" : room.motif === "compass" ? "explorers" : room.motif === "lake" ? "scenic" : "hikers"}`)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {!user && (
            <p className="mt-4 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
              {t("home.signInToPost")}
            </p>
          )}
          <Link to="/chat" className="btn-ember mt-6">
            {t("home.joinChat")}
          </Link>
        </div>
      </section>

      <CompassDivider />

      <section className="vintage-section" id="builder" aria-labelledby="builder-heading">
        <div className="mx-auto max-w-content">
          <h2 id="builder-heading" className="vintage-h2">
            {t("home.builderTitle")}
          </h2>
          <p className="vintage-body mt-3 max-w-xl" style={{ color: "hsl(var(--muted-foreground))" }}>
            {t("home.builderBody")}
          </p>
          {!builderOpen ? (
            <div className="mt-6 grid items-start gap-6 xl:grid-cols-12">
              <div className="leather-frame grain xl:col-span-7">
                <PhysicalMap
                  pins={builderPins}
                  twine={builderTwine}
                  label={t("map.countryAria")}
                  attribution={t("map.osmCredit")}
                  linkedPlacesLabel={t("map.linkedPlaces")}
                  places={builderPins.map((pin) => ({ id: pin.id, href: pin.href, label: pin.label }))}
                />
              </div>
              <div className="xl:col-span-5">
                <button type="button" className="btn-ember" onClick={() => setBuilderOpen(true)}>
                  {t("home.builderStart")}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <JourneyPlanner />
            </div>
          )}
        </div>
      </section>

      <CompassDivider />

      <section className="vintage-section" aria-labelledby="season-heading">
        <div className="mx-auto max-w-content">
          <h2 id="season-heading" className="vintage-h2">
            {t("home.seasonTitle")}
          </h2>
          <p className="vintage-body mt-3" style={{ color: "hsl(var(--muted-foreground))" }}>
            {t("home.seasonBody")}
          </p>
          {season.winterNote && (
            <p className="vintage-body mt-2" style={{ color: "hsl(var(--parchment-text))" }}>
              {fill(t("home.seasonWinter"), { n: season.inSeasonCount })}
            </p>
          )}
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {season.picks.map((pick) => (
              <RouteTicket
                key={pick.slug}
                slug={pick.slug}
                comingSoon={pick.comingSoon}
                inSeason={!pick.comingSoon}
              />
            ))}
          </div>
        </div>
      </section>

      <CompassDivider />

      <section className="vintage-section" aria-labelledby="recommended-heading">
        <div className="mx-auto max-w-content">
          <h2 id="recommended-heading" className="vintage-h2">
            {t("home.recommendedTitle")}
          </h2>
          <p className="vintage-body mt-3" style={{ color: "hsl(var(--muted-foreground))" }}>
            {t("home.recommendedBody")}
          </p>
          <div className="mt-6 grid gap-4">
            {RECOMMENDED_SLUGS.map((slug) => (
              <RouteTicket key={slug} slug={slug} large />
            ))}
          </div>
          <Link to="/routes" className="btn-brass mt-6">
            {t("home.allRoutesCta")}
          </Link>
        </div>
      </section>

      <CompassDivider />

      <section className="vintage-section" aria-labelledby="combos-heading">
        <div className="mx-auto max-w-content">
          <h2 id="combos-heading" className="vintage-h2">
            {t("home.combosTitle")}
          </h2>
          <p className="vintage-body mt-3 max-w-xl" style={{ color: "hsl(var(--muted-foreground))" }}>
            {t("home.combosBody")}
          </p>
          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            {comboRoutes.map((route) => {
              const facts = routeFacts(route.id, lang, route);
              const eat = facts.eatAndRest[0];
              const text = routeText(route.id, lang, route);
              const sightId = route.spotIds[0];
              const sight = spots.find((item) => item.id === sightId);
              const sightName = sightId ? spotText(sightId, lang, sight).title : "";
              if (!eat) return null;
              return (
                <Link
                  key={route.id}
                  to={`/routes/${route.id}`}
                  className="ticket paper grain flex min-h-[48px] flex-col gap-3 p-4 no-underline md:flex-row"
                >
                  <div className="flex-1">
                    <Stamp rotate={-2}>{t("home.fromRoute")}</Stamp>
                    <h3 className="vintage-card-title mt-3">{eat.name}</h3>
                    <p className="vintage-body mt-2 text-sm">{eat.description}</p>
                  </div>
                  <div className="ticket__stub flex-1 pl-4">
                    <p className="vintage-card-title">{text.title}</p>
                    {sightName ? (
                      <>
                        <p className="vintage-data mt-2" style={{ color: "#5A4A3C" }}>
                          {t("home.nearbySight")}
                        </p>
                        <p className="vintage-note mt-1">{sightName}</p>
                      </>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <CompassDivider />

      <section className="vintage-section leather grain finale-stitch relative overflow-hidden" aria-labelledby="finale-heading">
        <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 opacity-40 xl:block" aria-hidden="true">
          <CompassRose size={220} />
        </div>
        <div className="relative mx-auto max-w-3xl text-center">
          <div className="wax-seal mx-auto mb-6" aria-hidden="true" />
          <h2 id="finale-heading" className="vintage-h2" style={{ fontSize: "clamp(36px, 6vw, 72px)" }}>
            {t("home.finaleTitle")}
          </h2>
          <p className="vintage-body mx-auto mt-4 max-w-lg" style={{ color: "hsl(var(--parchment-text))" }}>
            {t("home.finaleBody")}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/routes" className="btn-ember w-full sm:w-auto">
              {t("hero.cta")}
            </Link>
            <Link to="/spots" className="btn-brass w-full sm:w-auto">
              {t("home.seePlaces")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
