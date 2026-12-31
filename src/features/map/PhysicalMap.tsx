import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useLang } from "@/features/shell/lang";
import { COUNTRY_PATH, LAKE_PATHS, MAP_ART_TRANSFORM, MAP_HEIGHT, MAP_VIEWBOX, MAP_WIDTH, mapPoint } from "./macedonia-paths";
import { applyMapLabels, measureMapLabels, placeLabels } from "./placeLabels";
import { spreadPins } from "./spreadPins";
import { sagPath } from "./twine";
import { lakeMarks, rangeMarks } from "./treasureArt";
import { CompassRose } from "@/features/vintage/CompassRose";

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href: string;
  brass?: boolean;
  selected?: boolean;
  showLabel?: boolean;
}

export interface MapTwine {
  id: string;
  points: Array<{ lat: number; lng: number }>;
}

export function PhysicalMap({
  pins,
  twine = [],
  label,
  attribution,
  linkedPlacesLabel,
  places,
  subtitle,
}: {
  pins: MapPin[];
  twine?: MapTwine[];
  label: string;
  attribution: string;
  linkedPlacesLabel: string;
  places: Array<{ id: string; href: string; label: string }>;
  subtitle?: string;
}) {
  const { lang } = useLang();
  const ranges = rangeMarks(lang);
  const lakes = lakeMarks(lang);
  const canvasRef = useRef<HTMLDivElement>(null);
  const placed = spreadPins(
    pins.map((pin) => ({ ...pin, ...mapPoint(pin.lat, pin.lng) })),
    MAP_WIDTH,
    MAP_HEIGHT,
  );
  const labels = placeLabels(
    placed.map((item) => ({
      x: item.x,
      y: item.y,
      label: item.showLabel === false ? "" : item.label,
      width: Math.max(72, item.label.length * 8),
      height: 24,
    })),
    MAP_WIDTH,
    MAP_HEIGHT,
  );

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const layout = () => {
      applyMapLabels(canvas, measureMapLabels(canvas));
      applyMapLabels(canvas, measureMapLabels(canvas));
    };
    layout();
    let active = true;
    void document.fonts?.ready.then(() => {
      if (active) layout();
    });
    const observer = new ResizeObserver(layout);
    observer.observe(canvas);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [lang, pins]);

  return (
    <figure className="physical-map paper grain" role="group" aria-label={label}>
      <div className="physical-map__canvas" ref={canvasRef}>
        <svg className="map-art" viewBox={MAP_VIEWBOX} aria-hidden="true">
          <defs>
            <filter id="ink-rough">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" />
            </filter>
          </defs>
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#E4C98A" />
          <ellipse cx="168" cy="168" rx="54" ry="42" fill="#C4A06A" opacity="0.22" />
          <ellipse cx="820" cy="210" rx="70" ry="48" fill="#A67C4A" opacity="0.16" />
          <ellipse cx="120" cy="700" rx="46" ry="28" fill="#A67C4A" opacity="0.14" />
          <circle cx="210" cy="560" r="38" fill="none" stroke="#8A5A32" strokeOpacity="0.28" strokeWidth="7" />
          <circle cx="760" cy="150" r="26" fill="none" stroke="#8A5A32" strokeOpacity="0.22" strokeWidth="5" />
          <g stroke="#8A5A32" strokeOpacity="0.16" strokeWidth="1">
            {Array.from({ length: 18 }, (_, index) => (
              <line key={`hatch-${index}`} x1={40 + index * 18} y1="760" x2={90 + index * 18} y2="700" />
            ))}
          </g>
          {Array.from({ length: 16 }, (_, index) => {
            const angle = (index * Math.PI) / 8;
            const cx = 820;
            const cy = 640;
            return (
              <line
                key={angle}
                x1={cx}
                y1={cy}
                x2={cx + Math.cos(angle) * 980}
                y2={cy + Math.sin(angle) * 980}
                stroke="#6B4A2A"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
            );
          })}
          <g transform={MAP_ART_TRANSFORM}>
          <path d={COUNTRY_PATH} fill="#F3E2B4" stroke="#3B2416" strokeWidth="4.2" filter="url(#ink-rough)" />
          <path d={LAKE_PATHS.ohrid} fill="#8AA0A4" fillOpacity="0.35" stroke="#3B2416" strokeWidth="1.2" />
          <path d={LAKE_PATHS.prespa} fill="#8AA0A4" fillOpacity="0.35" stroke="#3B2416" strokeWidth="1.2" />
          <path d={LAKE_PATHS.dojran} fill="#8AA0A4" fillOpacity="0.35" stroke="#3B2416" strokeWidth="1.2" />
          <path d={LAKE_PATHS.mavrovo} fill="#8AA0A4" fillOpacity="0.35" stroke="#3B2416" strokeWidth="1.2" />
          </g>
          {lakes.map((lake) => (
            <g key={lake.id} stroke="#3B4A4C" strokeWidth="1" fill="none" opacity="0.7">
              <path d={`M${lake.x - 16} ${lake.y} Q${lake.x - 8} ${lake.y - 5} ${lake.x} ${lake.y} T${lake.x + 16} ${lake.y}`} />
              <path d={`M${lake.x - 14} ${lake.y + 6} Q${lake.x - 6} ${lake.y + 1} ${lake.x + 2} ${lake.y + 6} T${lake.x + 16} ${lake.y + 6}`} />
              <text x={lake.x} y={lake.y + 22} textAnchor="middle" fill="#3B2416" stroke="none" fontFamily="Caveat, cursive" fontSize="18">
                {lake.label}
              </text>
            </g>
          ))}
          {ranges.map((range) => (
            <g key={range.id} transform={`translate(${range.x} ${range.y})`}>
              <path d="M-16 8 L-6 -10 L0 -2 L8 -14 L18 8 Z" fill="none" stroke="#3B2416" strokeWidth="1.4" />
              <path d="M-10 8 L-4 0 M2 8 L8 -4" stroke="#6B4A2A" strokeWidth="0.8" />
              <text y="22" textAnchor="middle" fill="#3B2416" fontFamily="Caveat, cursive" fontSize="16">
                {range.label}
              </text>
            </g>
          ))}
          {twine.map((line) => {
            const projected = line.points.map((point) => mapPoint(point.lat, point.lng));
            if (projected.length < 2) return null;
            const d = sagPath(projected);
            return <path key={line.id} className="ink-trail" d={d} />;
          })}
          <g className="map-cartouche">
            <path d="M28 34 H250 L238 78 H40 Z" fill="#F6E7C4" stroke="#3B2416" strokeWidth="1.8" />
            <path d="M28 34 L16 46 L28 58 M250 34 L262 46 L250 58" fill="#E7D3A4" stroke="#3B2416" strokeWidth="1.4" />
            <text x="139" y="58" textAnchor="middle" fill="#3B2416" fontFamily="Caveat, cursive" fontSize="30">
              SoulRide
            </text>
            <text x="139" y="74" textAnchor="middle" fill="#5A2418" fontFamily="Caveat, cursive" fontSize="14">
              {subtitle ?? (lang === "en" ? "Map of the roads" : "Карта на патиштата")}
            </text>
          </g>
          <g transform="translate(268 42)" fill="none" stroke="#3B2416" strokeWidth="1.4">
            <circle cx="16" cy="16" r="14" />
            <path d="M16 4 L19 14 L16 12 L13 14 Z" fill="#3B2416" />
          </g>
        </svg>
        <div className="physical-map__folds" aria-hidden="true" />
        <div className="physical-map__vignette" aria-hidden="true" />
        <div className="physical-map__age" aria-hidden="true" />
        {placed.map((pin, index) => {
          const placement = labels[index];
          return (
            <Link
              key={pin.id}
              to={pin.href}
              className={`pushpin treasure-x treasure-x--${placement.side} ${pin.selected ? "pushpin--teal" : ""}`}
              style={{
                left: `${(pin.x / MAP_WIDTH) * 100}%`,
                top: `${(pin.y / MAP_HEIGHT) * 100}%`,
              }}
              aria-label={pin.label}
              aria-current={pin.selected ? "true" : undefined}
            >
              <span className="treasure-x__mark" aria-hidden="true">X</span>
              {pin.showLabel === false ? null : (
                <span
                  className="pushpin__label"
                  style={{ left: `${placement.dx + 14}px`, top: `${placement.dy + 14}px`, right: "auto", bottom: "auto", transform: "none" }}
                >
                  {pin.label}
                </span>
              )}
            </Link>
          );
        })}
        <div className="map-compass" aria-hidden="true">
          <CompassRose size={168} />
        </div>
        <p className="physical-map__credit">{attribution}</p>
      </div>
      <figcaption className="sr-only">{linkedPlacesLabel}</figcaption>
      <ol className="sr-only">
        {places.map((place) => (
          <li key={place.id}>
            <Link to={place.href}>{place.label}</Link>
          </li>
        ))}
      </ol>
    </figure>
  );
}
