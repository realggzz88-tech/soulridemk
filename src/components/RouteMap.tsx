import { useLang } from "@/features/shell/lang";
import { spotText } from "@/lib/place-copy";
import { usePhrase } from "@/locales/phrase";
import { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Spot } from "@/lib/content";
import { Compass, Navigation, Loader2, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import MapLoadingSpinner from "./MapLoadingSpinner";
import { MAP_TILE_ATTRIBUTION, MAP_TILE_URL } from "@/lib/map-tiles";
import { CompassRose } from "@/features/vintage/CompassRose";

interface RouteMapProps {
  spots: Spot[];
  routeTitle: string;
}

function pinHtml(index: number, total: number) {
  const brass = index === 0;
  const head = brass
    ? "radial-gradient(circle at 32% 28%, #F1DFB5 0%, #C9A66B 45%, #7A5A2E 100%)"
    : "radial-gradient(circle at 32% 28%, #FFD9BF 0%, #F47434 38%, #B8410F 78%, #6E2408 100%)";
  return `
    <div style="position:relative;width:48px;height:48px;">
      <div style="position:absolute;left:15px;top:6px;width:18px;height:18px;border-radius:50%;background:${head};filter:drop-shadow(3px 5px 3px rgb(0 0 0 / .45));display:flex;align-items:center;justify-content:center;color:#120F0D;font:700 10px/1 Oswald,sans-serif;">${index + 1}</div>
      <div style="position:absolute;left:22px;top:22px;width:0;height:0;border-left:2px solid transparent;border-right:2px solid transparent;border-top:8px solid #2A1F17;"></div>
      <span style="position:absolute;width:1px;height:1px;overflow:hidden;">${index + 1}/${total}</span>
    </div>
  `;
}

const RouteMap = ({ spots, routeTitle }: RouteMapProps) => {
  const t = usePhrase();
  const { lang } = useLang();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLineRef = useRef<L.Polyline[]>([]);
  const markersRef = useRef<L.Marker[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState<"idle" | "success" | "denied">("idle");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [moveEnabled, setMoveEnabled] = useState(() => typeof window !== "undefined" && window.innerWidth >= 768);
  const locationButtonLabel = isLocating ? t("map.locating") : locationStatus === "success" ? t("map.located") : t("map.useLocation");

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 100);
  };

  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus("denied");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationStatus("success");
        setIsLocating(false);
        toast({
          title: t("map.locationFound"),
          description: t("map.locationFoundBody"),
        });
      },
      () => {
        setLocationStatus("denied");
        setIsLocating(false);
        toast({
          title: t("map.locationMissing"),
          description: t("map.locationMissingBody"),
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [t]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    try {
      const lats = spots.map((s) => s.coordinates.lat);
      const lngs = spots.map((s) => s.coordinates.lng);
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
      const mobile = window.innerWidth < 768;

      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: 9,
        zoomControl: false,
        scrollWheelZoom: false,
        dragging: !mobile,
        zoomAnimation: false,
        fadeAnimation: false,
        markerZoomAnimation: false,
      });

      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.control.scale({ metric: true, imperial: false, position: "bottomleft" }).addTo(map);

      L.tileLayer(MAP_TILE_URL, {
        attribution: MAP_TILE_ATTRIBUTION,
        maxZoom: 19,
      }).addTo(map);

      map.attributionControl?.setPrefix(t("map.leafletPrefix"));
      const labelChrome = () => {
        map.getContainer().querySelectorAll<HTMLElement>(".leaflet-popup-close-button").forEach((button) => {
          button.setAttribute("aria-label", t("map.closePopup"));
        });
        map.getContainer().querySelectorAll<HTMLElement>(".leaflet-marker-icon").forEach((marker) => {
          const title = marker.getAttribute("title");
          if (title) marker.setAttribute("aria-label", title);
          marker.removeAttribute("aria-hidden");
        });
        map.getContainer().querySelectorAll<HTMLElement>(".leaflet-control-zoom-in").forEach((button) => {
          button.setAttribute("aria-label", t("map.zoomIn"));
        });
        map.getContainer().querySelectorAll<HTMLElement>(".leaflet-control-zoom-out").forEach((button) => {
          button.setAttribute("aria-label", t("map.zoomOut"));
        });
      };
      map.on("popupopen", labelChrome);
      labelChrome();

      mapRef.current = map;
      setIsMapLoading(false);

      return () => {
        try {
          map.remove();
        } catch {
          // A half-initialized map cannot tear down.
        }
        mapRef.current = null;
      };
    } catch {
      setIsMapLoading(false);
    }
  }, [spots, t]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (moveEnabled) map.dragging.enable();
    else map.dragging.disable();
  }, [moveEnabled]);

  useEffect(() => {
    if (!mapRef.current) return;

    try {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      routeLineRef.current.forEach((line) => line.remove());
      routeLineRef.current = [];

      if (userLocation) {
        const userIcon = L.divIcon({
          className: "pushpin-marker",
          html: `<div style="width:16px;height:16px;border-radius:50%;background:#35B6A5;border:2px solid #EFE3CC;"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
          icon: userIcon,
          title: t("map.yourPosition"),
          alt: t("map.yourPosition"),
        }).addTo(mapRef.current);
      }

      spots.forEach((spot, index) => {
        const title = spotText(spot.id, lang, spot).title;
        const icon = L.divIcon({
          className: "pushpin-marker",
          html: pinHtml(index, spots.length),
          iconSize: [48, 48],
          iconAnchor: [24, 30],
        });
        const marker = L.marker([spot.coordinates.lat, spot.coordinates.lng], {
          icon,
          title,
          alt: title,
          keyboard: true,
        })
          .addTo(mapRef.current!)
          .bindPopup(
            `<div style="min-width:160px;padding:8px;font-family:Bitter,serif;color:#2A1F17;">
              <strong style="display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8A3410;">${t("map.stop").replace("{{n}}", String(index + 1))}</strong>
              <h3 style="margin:4px 0;font-size:16px;">${title}</h3>
              <p style="margin:0;font-family:Caveat,cursive;font-size:20px;color:#5A4A3C;">${spotText(spot.id, lang, spot).tagline}</p>
            </div>`,
            { className: "vintage-popup" },
          );
        markersRef.current.push(marker);
      });
      mapRef.current?.getContainer().querySelectorAll<HTMLElement>(".leaflet-marker-icon").forEach((marker) => {
        const title = marker.getAttribute("title");
        if (title) marker.setAttribute("aria-label", title);
        marker.removeAttribute("aria-hidden");
      });

      const waypoints = spots.map((s) => [s.coordinates.lat, s.coordinates.lng] as [number, number]);
      if (waypoints.length > 1) {
        const sagged: [number, number][] = [];
        for (let i = 0; i < waypoints.length; i += 1) {
          sagged.push(waypoints[i]);
          const next = waypoints[i + 1];
          if (!next) continue;
          for (let step = 1; step < 8; step += 1) {
            const t = step / 8;
            const lat = (1 - t) * waypoints[i][0] + t * next[0] - 0.012 * 4 * t * (1 - t);
            const lng = (1 - t) * waypoints[i][1] + t * next[1];
            sagged.push([lat, lng]);
          }
        }
        const baseLine = L.polyline(sagged, {
          color: "#B8410F",
          weight: 3,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(mapRef.current);
        const dashLine = L.polyline(sagged, {
          color: "#F47434",
          weight: 3,
          opacity: 0.95,
          dashArray: "4, 4",
          lineCap: "round",
          lineJoin: "round",
        }).addTo(mapRef.current);
        routeLineRef.current = [baseLine, dashLine];
      }

      if (waypoints.length) {
        mapRef.current.fitBounds(L.latLngBounds(waypoints), { padding: [50, 50], animate: false });
      }
    } catch {
      // Keep the route page usable when the map cannot draw.
    }
  }, [spots, userLocation, lang, t]);

  return (
    <div
      className={cn("vintage-map leather-frame relative overflow-hidden", isFullscreen && "fixed inset-2 z-50 sm:inset-4")}
    >
      {isMapLoading && <MapLoadingSpinner message={t("map.loadingRoute")} />}

      <div
        ref={mapContainerRef}
        className={cn("w-full", isFullscreen ? "h-full" : "h-[320px] sm:h-[420px] md:h-[520px]")}
        style={{ background: "#EFE3CC" }}
        role="group"
        aria-label={routeTitle}
      />

      {!moveEnabled && (
        <button
          type="button"
          className="btn-ember absolute left-3 top-3 z-[400]"
          onClick={() => setMoveEnabled(true)}
        >
          {t("map.tapToMove")}
        </button>
      )}

      <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={getUserLocation}
          disabled={isLocating}
          aria-label={locationButtonLabel}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#8C6A3A] bg-[#EFE3CC] px-3 text-sm text-[#2A1F17]"
        >
          {isLocating ? <Loader2 size={16} className="animate-spin" /> : locationStatus === "success" ? <Navigation size={16} /> : <Compass size={16} />}
          <span className="hidden font-medium sm:inline">
            {isLocating ? t("map.locating") : locationStatus === "success" ? t("map.located") : t("map.useLocation")}
          </span>
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? t("map.exitFullscreen") : t("map.fullscreen")}
          className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-[#8C6A3A] bg-[#EFE3CC] text-[#2A1F17]"
        >
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-10 right-3 z-[400] opacity-80" aria-hidden="true">
        <CompassRose size={56} />
      </div>
      <div className="physical-map__folds" aria-hidden="true" />
    </div>
  );
};

export default RouteMap;
