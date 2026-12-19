import { useParams, Link, useNavigate } from "react-router-dom";
import { useUiRoute, useUiRoutes, useUiSpots } from "@/lib/content";
import {
  ArrowLeft, ChevronRight,
  Share2, Copy, Compass, AlertTriangle, Check, Coffee, Bed, Utensils, Eye, Info, Camera
} from "lucide-react";
import { lazy, Suspense, useState, useEffect, useLayoutEffect, useMemo } from "react";
import { toast } from "@/hooks/use-toast";
import { StartRouteButton } from "@/components/StartDrivingButton";
import RoutePhotoSlider from "@/components/RoutePhotoSlider";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import Seo from "@/components/Seo";
import { routeSeo } from "@/lib/seo";
import { useLang } from "@/features/shell/lang";
import { routeFacts, routeText, spotText } from "@/lib/place-copy";
import { fill } from "@/locales/interface";
import { usePhrase } from "@/locales/phrase";
import { RouteDashboard } from "@/features/routes/RouteDashboard";
import { difficultyLabel, regionLabel } from "@/features/routes/format";
import { Stamp } from "@/features/vintage/Stamp";
import { RouteTicket } from "@/features/home/RouteTicket";

const RouteMap = lazy(() => import("@/components/RouteMap"));
const routeMapFrame = "h-[320px] sm:h-[420px] md:h-[520px]";

const RouteDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const route = useUiRoute(id);
  const { lang } = useLang();
  const t = usePhrase();
  const text = routeText(route?.id, lang, route);
  const facts = route ? routeFacts(route.id, lang, route) : null;
  const routes = useUiRoutes();
  const allSpots = useUiSpots();
  const [copied, setCopied] = useState(false);

  const [mapReady, setMapReady] = useState(false);

  // Scroll to top on mount
  useLayoutEffect(() => {
    document.getElementById("boot-route-hero")?.remove();
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  useEffect(() => {
    const start = () => setMapReady(true);
    const idle = window.requestIdleCallback;
    if (idle) {
      const handle = idle(start, { timeout: 1200 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = window.setTimeout(start, 200);
    return () => window.clearTimeout(timer);
  }, [id]);

  // Get actual spot data for this route
  const routeSpots = useMemo(() => {
    if (!route) return [];
    return route.spotIds
      .map(spotId => allSpots.find(s => s.id === spotId))
      .filter((spot): spot is NonNullable<typeof spot> => spot !== undefined);
  }, [route, allSpots]);

  // Generate photos for slider from route spots
  const sliderPhotos = useMemo(() => {
    const captionKeys = [
      "carousel.routeCaption0",
      "carousel.routeCaption1",
      "carousel.routeCaption2",
      "carousel.routeCaption3",
      "carousel.routeCaption4",
      "carousel.routeCaption5",
    ];

    return routeSpots.slice(0, 6).flatMap((spot, spotIndex) =>
      spot.photos.slice(0, 1).map((photo) => {
        const title = spotText(spot.id, lang, spot).title;
        return {
          photo,
          title,
          caption: `${t(captionKeys[spotIndex % captionKeys.length] ?? "carousel.routeCaption0")}: ${title}`,
        };
      }),
    );
  }, [routeSpots, lang, t]);

  if (!route) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Seo
          title={t("missing.routeTitle")}
          description={t("missing.routeSeo")}
          path={`/routes/${id ?? ""}`}
          noindex
        />
        <div className="text-center animate-fade-up">
          <h1 className="font-display text-4xl mb-4">{t("missing.routeTitle")}</h1>
          <p className="text-muted-foreground mb-6">{t("missing.routeBody")}</p>
          <Link to="/" className="text-earth-green-glow hover:underline">
            {t("missing.routeHome")}
          </Link>
        </div>
      </div>
    );
  }

  // Share functionality
  const handleShare = async () => {
    const shareText = `${text.title} | SoulRide\n\n"${text.tagline}"\n\n${route.distance} • ${route.duration}\n\n`;
    const shareUrl = window.location.href;

    try {
      await navigator.clipboard.writeText(shareText + shareUrl);
      setCopied(true);
      toast({
        title: t("detail.copied"),
        description: t("detail.copiedBody"),
      });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast({
        title: t("share.copy"),
        description: t("share.copy"),
        variant: "destructive",
      });
    }
  };

  const meta = routeSeo(route, lang, text.title);

  return (
    <div className="vintage-page leather grain min-h-screen">
      <Seo title={meta.title} description={meta.description} path={meta.path} />
      {/* Hero Photo Slider - Immediate Visual Impact */}
      <RoutePhotoSlider photos={sliderPhotos} routeTitle={text.title} />
      {/* Compact Header with Route Info */}
      <section className="px-4 pb-6 pt-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <button
            onClick={() => navigate(-1)}
            className="btn-brass mb-4"
          >
            <ArrowLeft size={18} />
            <span className="text-sm">{t("missing.back")}</span>
          </button>

          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <Stamp rotate={-3}>{regionLabel(lang, route.region)}</Stamp>
                <Stamp tone="teal" rotate={3}>{difficultyLabel(lang, route.difficulty)}</Stamp>
              </div>

              <p className="vintage-note mb-2" style={{ color: "hsl(var(--parchment-text))" }}>
                {`“${text.tagline}”`}
              </p>
              <h1 className="vintage-h1">
                {text.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <button
                onClick={handleShare}
                className="btn-brass"
              >
                {copied ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copied ? t("detail.shareCopied") : t("detail.share")}</span>
                <Copy size={12} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <RouteDashboard slug={id} />

      {/* Full-Width Interactive Map - HERO POSITION */}
      <section className="px-4 md:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2">
                <Compass size={20} className="text-[hsl(var(--brass))]" />
              </div>
              <h2 className="vintage-h2" style={{ fontSize: "clamp(24px, 3vw, 36px)" }}>{t("detail.routeMap")}</h2>
            </div>
            
            {/* Start Route Button - Desktop */}
            <StartRouteButton
              waypoints={routeSpots.map(spot => ({
                lat: spot.coordinates.lat,
                lng: spot.coordinates.lng,
                name: spotText(spot.id, lang, spot).title,
              }))}
              className="hidden md:flex"
            />
          </div>
          
          {mapReady ? (
            <Suspense fallback={<MapPlaceholder busy onActivate={() => undefined} className={routeMapFrame} />}>
              <RouteMap spots={routeSpots} routeTitle={text.title} />
            </Suspense>
          ) : (
            <MapPlaceholder busy onActivate={() => undefined} className={routeMapFrame} />
          )}

          {/* Mobile Start Button */}
          <div className="mt-4 flex justify-center md:hidden">
            <StartRouteButton
              waypoints={routeSpots.map(spot => ({
                lat: spot.coordinates.lat,
                lng: spot.coordinates.lng,
                name: spotText(spot.id, lang, spot).title,
              }))}
            />
          </div>

          {/* Map Note */}
          <p className="text-xs text-muted-foreground text-center mt-3 tracking-wide">
            {t("detail.gpsNote")}
          </p>
        </div>
      </section>

      {/* Clean Information Sections */}
      <section className="px-4 py-10 md:px-8">
        <div className="mx-auto max-w-7xl">
          
          <div className="mb-10 text-center">
            <p className="vintage-note text-lg" style={{ color: "hsl(var(--parchment-text))" }}>
              {t("detail.savor")}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            
            <div className="lg:col-span-2">
              <div className="leather-panel grain p-6">
                  <div className="mb-2 flex items-center gap-3">
                    <Eye size={20} className="text-[hsl(var(--brass))]" />
                    <h3 className="vintage-card-title" style={{ color: "hsl(var(--parchment-text))" }}>
                      {t("detail.viewsOnRoute")}
                    </h3>
                  </div>
                  <p className="mb-5 ml-8 text-xs text-muted-foreground">
                    {t("detail.viewpoints")}
                  </p>
                  
                  <div className="space-y-0">
                    {routeSpots.map((spot, index) => (
                      <div key={spot.id}>
                        <div className="group flex gap-4 py-4">
                          <div className="stop-disc" aria-hidden="true">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <Camera size={14} className="text-[hsl(var(--brass))]" />
                              <Link 
                                to={`/spots/${spot.id}`}
                                className="font-display text-lg tracking-wide text-foreground"
                              >
                                {spotText(spot.id, lang, spot).title}
                              </Link>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {facts?.thingsToDo[spot.id] || spotText(spot.id, lang, spot).tagline}
                            </p>
                          </div>
                          <Link 
                            to={`/spots/${spot.id}`}
                            aria-label={fill(t("detail.openSpot"), { name: spotText(spot.id, lang, spot).title })}
                            className="flex min-h-12 min-w-12 flex-shrink-0 items-center justify-center self-center text-[hsl(var(--brass))]"
                          >
                            <ChevronRight size={16} aria-hidden />
                          </Link>
                        </div>
                        
                        {index < routeSpots.length - 1 && (
                          <div className="ml-5 flex items-center gap-3 py-2" aria-hidden="true">
                            <div className="h-6 w-[2px] bg-[hsl(var(--brass))]" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
              </div>
            </div>

            <div>
              <div className="leather-panel grain h-full p-6">
                  <div className="mb-2 flex items-center gap-3">
                    <Coffee size={20} className="text-[hsl(var(--brass))]" />
                    <h3 className="vintage-card-title" style={{ color: "hsl(var(--parchment-text))" }}>
                      {t("detail.eat")}
                    </h3>
                  </div>
                  <p className="mb-5 ml-8 text-xs text-muted-foreground">
                    {t("detail.refuel")}
                  </p>
                  
                  <ul className="space-y-4">
                    {(facts?.eatAndRest ?? route.eatAndRest).map((place, index) => {
                      const isRest = place.description.toLowerCase().includes('rest') || 
                                     place.description.toLowerCase().includes('stay') ||
                                     place.description.toLowerCase().includes('hut');
                      const IconComponent = isRest ? Bed : Utensils;
                      
                      return (
                        <li key={index} className="border-b border-[hsl(var(--brass)/0.25)] pb-4 last:border-0 last:pb-0">
                          <div className="flex items-start gap-2">
                            <div className="mt-0.5 p-1.5">
                              <IconComponent size={14} className="text-[hsl(var(--brass))]" />
                            </div>
                            <div>
                              <h4 className="text-sm font-medium text-foreground">
                                {place.name}
                              </h4>
                              <p className="mt-1 text-xs italic leading-relaxed text-muted-foreground">
                                {place.description}
                              </p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Route Details - Enhanced with icons */}
      <section className="py-10 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Rider Tips */}
            <div className="leather-panel grain p-6">
                <div className="mb-2 flex items-center gap-3">
                  <AlertTriangle size={20} className="text-[hsl(var(--brass))]" />
                  <h3 className="vintage-card-title" style={{ color: "hsl(var(--parchment-text))" }}>
                    {t("detail.riderTips")}
                  </h3>
                </div>
                <p className="mb-5 ml-8 text-xs text-muted-foreground">
                  {t("detail.wisdom")}
                </p>
                
                <ul className="space-y-3">
                  {text.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-3 p-3 text-sm">
                      <span className="stop-disc mt-0.5 h-8 w-8 text-sm">{index + 1}</span>
                      <span className="text-foreground/90">{tip}</span>
                    </li>
                  ))}
                </ul>
            </div>
          </div>
        </div>
      </section>

      {/* The Journey Description */}
      <section className="px-4 py-10 md:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 flex items-center justify-center gap-3">
            <Info size={20} className="text-[hsl(var(--brass))]" />
            <h3 className="vintage-card-title" style={{ color: "hsl(var(--parchment-text))" }}>{t("detail.journey")}</h3>
          </div>
          <p className="text-foreground/90 leading-relaxed text-lg tracking-wide italic">
            {text.long}
          </p>
        </div>
      </section>

      <section className="px-4 py-12 md:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="vintage-h2 mb-8 text-center">
            {t("detail.more")}
          </h2>
          <div className="mb-10 grid gap-6 md:grid-cols-3">
            {routes
              .filter(r => r.id !== route.id)
              .slice(0, 3)
              .map((otherRoute) => (
                <RouteTicket key={otherRoute.id} slug={otherRoute.id} />
              ))}
          </div>

          <div className="flex justify-center">
            <Link to="/routes" className="btn-brass">
              <ArrowLeft size={18} />
              <span>{t("detail.backRoutes")}</span>
              <Compass size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RouteDetailPage;
