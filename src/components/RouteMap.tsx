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

function pinHtml(index: number) {
  return `
    <div style="position:relative;width:48px;height:56px;">
      <div aria-hidden="true" style="position:absolute;left:14px;top:0;color:#8E1E16;font:700 28px/1 Caveat,cursive;">X</div>
      <div style="position:absolute;left:4px;top:30px;min-width:40px;padding:1px 4px;background:#F6E7C4;border:1px solid #3B2A1C;color:#2A1F17;font:700 16px/1.1 Caveat,cursive;text-align:center;">${index + 1}</div>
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
      map.scrollWheelZoom.disable();
      const enableWheel = () => map.scrollWheelZoom.enable();
      const disableWheel = () => map.scrollWheelZoom.disable();
      map.getContainer().addEventListener("click", enableWheel);
      map.getContainer().addEventListener("focusin", enableWheel);
      map.getContainer().addEventListener("mouseleave", disableWheel);
      map.getContainer().tabIndex = 0;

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
        map.getContainer().removeEventListener("click", enableWheel);
        map.getContainer().removeEventListener("focusin", enableWheel);
        map.getContainer().removeEventListener("mouseleave", disableWheel);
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
        const title = `${index + 1}, ${spotText(spot.id, lang, spot).title}`;
        const icon = L.divIcon({
          className: "pushpin-marker",
          html: pinHtml(index),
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
        const dashLine = L.polyline(sagged, {
          color: "#6B2418",
          weight: 5,
          opacity: 0.95,
          dashArray: "10, 8",
          lineCap: "butt",
          lineJoin: "round",
        }).addTo(mapRef.current);
        routeLineRef.current = [dashLine];
      }

      if (waypoints.length) {
        mapRef.current.fitBounds(L.latLngBounds(waypoints), { padding: [78, 78], animate: false });
        const scale = mapRef.current.getContainer().querySelector(".leaflet-control-scale");
        const host = document.querySelector(".route-map-scale");
        if (scale && host && scale.parentElement !== host) host.appendChild(scale);
      }
    } catch {
      // Keep the route page usable when the map cannot draw.
    }
  }, [spots, userLocation, lang, t]);

  return (
    <div>
      {!moveEnabled && (
        <p className="route-map-note">{t("map.tapToMove")}</p>
      )}
      <div
        className={cn("vintage-map relative overflow-hidden", isFullscreen && "fixed inset-2 z-50 sm:inset-4")}
      >
        {isMapLoading && <MapLoadingSpinner message={t("map.loadingRoute")} />}

        <p className="route-map-cartouche">{routeTitle}</p>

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
            className="absolute inset-0 z-[390] cursor-pointer bg-transparent"
            aria-label={t("map.tapToMove")}
            onClick={() => setMoveEnabled(true)}
          />
        )}

        <div className="absolute right-4 top-16 z-[400] flex flex-col gap-2">
          <button
            type="button"
            onClick={getUserLocation}
            disabled={isLocating}
            aria-label={locationButtonLabel}
            className="inline-flex min-h-12 items-center gap-2 border border-[#3B2416] bg-[#F6E7C4] px-3 text-sm text-[#2A1F17]"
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
            className="inline-flex h-12 w-12 items-center justify-center border border-[#3B2416] bg-[#F6E7C4] text-[#2A1F17]"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>

        <div className="map-compass-leaflet opacity-90" aria-hidden="true">
          <CompassRose size={72} />
        </div>
        <div className="physical-map__folds" aria-hidden="true" />
      </div>
      <p className="route-map-scale" aria-hidden="true" />
    </div>
  );
};

export default RouteMap;
