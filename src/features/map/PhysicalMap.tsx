import { Link } from "react-router-dom";
import { COUNTRY_PATH, LAKE_PATHS, MAP_HEIGHT, MAP_VIEWBOX, MAP_WIDTH, projectPoint } from "./macedonia-paths";
import { spreadPins } from "./spreadPins";
import { sagPath } from "./twine";
import { CompassRose } from "@/features/vintage/CompassRose";

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href: string;
  brass?: boolean;
  selected?: boolean;
}

export interface MapTwine {
  id: string;
  points: Array<{ lat: number; lng: number }>;
}

export interface MapRouteLabel {
  id: string;
  label: string;
}

export function PhysicalMap({
  pins,
  twine = [],
  label,
  attribution,
  linkedPlacesLabel,
  places,
  routeLabels = [],
}: {
  pins: MapPin[];
  twine?: MapTwine[];
  label: string;
  attribution: string;
  linkedPlacesLabel: string;
  places: Array<{ id: string; href: string; label: string }>;
  routeLabels?: MapRouteLabel[];
}) {
  return (
    <figure className="physical-map paper grain" role="group" aria-label={label}>
      <div className="physical-map__canvas">
        <svg className="map-art" viewBox={MAP_VIEWBOX} aria-hidden="true">
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#EFE3CC" />
          <path d={COUNTRY_PATH} fill="#E4D5B8" stroke="#2A1F17" strokeWidth="2.2" />
          <path d={LAKE_PATHS.ohrid} fill="#35B6A5" fillOpacity="0.55" stroke="#0F5A51" strokeWidth="1" />
          <path d={LAKE_PATHS.prespa} fill="#35B6A5" fillOpacity="0.55" stroke="#0F5A51" strokeWidth="1" />
          <path d={LAKE_PATHS.dojran} fill="#35B6A5" fillOpacity="0.55" stroke="#0F5A51" strokeWidth="1" />
          <path d={LAKE_PATHS.mavrovo} fill="#35B6A5" fillOpacity="0.55" stroke="#0F5A51" strokeWidth="1" />
          {twine.map((line) => {
            const projected = line.points.map((point) => projectPoint(point.lat, point.lng));
            const d = sagPath(projected);
            return (
              <g key={line.id} opacity="0.75">
                <path className="twine" d={d} />
                <path className="twine-dash" d={d} />
              </g>
            );
          })}
        </svg>
        <div className="physical-map__folds" aria-hidden="true" />
        <div className="physical-map__vignette" aria-hidden="true" />
        <div className="physical-map__age" aria-hidden="true" />
        {spreadPins(
          pins.map((pin) => ({ ...pin, ...projectPoint(pin.lat, pin.lng) })),
          MAP_WIDTH,
          MAP_HEIGHT,
        ).map((pin) => {
          const point = pin;
          return (
            <Link
              key={pin.id}
              to={pin.href}
              className={`pushpin ${pin.brass ? "pushpin--brass" : ""} ${pin.selected ? "pushpin--teal" : ""}`}
              style={{
                left: `${(point.x / MAP_WIDTH) * 100}%`,
                top: `${(point.y / MAP_HEIGHT) * 100}%`,
              }}
              aria-label={pin.label}
              aria-current={pin.selected ? "true" : undefined}
            >
              <span className="pushpin__head" aria-hidden="true" />
              <span className="pushpin__needle" aria-hidden="true" />
              <span className="pushpin__label">{pin.label}</span>
            </Link>
          );
        })}
        {routeLabels.length > 0 && (
          <ul className="route-legend" aria-hidden="true">
            {routeLabels.map((route) => (
              <li key={route.id}>{route.label}</li>
            ))}
          </ul>
        )}
        <div className="map-compass" aria-hidden="true">
          <CompassRose size={56} />
        </div>
      </div>
      <figcaption className="sr-only">{linkedPlacesLabel}</figcaption>
      <ol className="sr-only">
        {places.map((place) => (
          <li key={place.id}>
            <Link to={place.href}>{place.label}</Link>
          </li>
        ))}
      </ol>
      <p className="px-3 py-2 text-[12px]" style={{ color: "#5A4A3C", fontFamily: "Inter, sans-serif" }}>
        {attribution}
      </p>
    </figure>
  );
}
