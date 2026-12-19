import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { routes } from "@/data/routes";
import { spots } from "@/data/spots";

import { useLang } from "@/features/shell/lang";
import { spotText } from "@/lib/place-copy";
import { usePhrase } from "@/locales/phrase";
import { PhysicalMap, type MapPin, type MapTwine } from "@/features/map/PhysicalMap";
import { CompassRose } from "@/features/vintage/CompassRose";

export function VintageBanner() {
  const t = usePhrase();
  const { lang } = useLang();
  const { user } = useAuth();
  const passportTo = user ? "/profile#passport" : "/signup";
  const sectionRef = useRef<HTMLElement>(null);
  const [bootTitle] = useState(() => typeof document !== "undefined" && Boolean(document.getElementById("hero-title")));

  useLayoutEffect(() => {
    const boot = document.getElementById("boot-copy");
    const title = document.getElementById("hero-title");
    const slot = sectionRef.current?.querySelector("[data-hero-title]");
    if (title && slot && boot?.contains(title)) {
      title.className = "vintage-h1";
      title.textContent = `${t("hero.line1")} ${t("hero.line2")}`;
      slot.replaceChildren(title);
    }
    boot?.remove();
  }, [t]);

  const stopIds = [...new Set(routes.flatMap((route) => route.spotIds))];
  const pins: MapPin[] = stopIds.flatMap((id) => {
    const spot = spots.find((item) => item.id === id);
    if (!spot) return [];
    return [
      {
        id,
        lat: spot.coordinates.lat,
        lng: spot.coordinates.lng,
        label: spotText(spot.id, lang, spot).title,
        href: `/spots/${spot.id}`,
      },
    ];
  });
  const twine: MapTwine[] = routes.map((route) => ({
    id: route.id,
    points: route.spotIds.flatMap((id) => {
      const spot = spots.find((item) => item.id === id);
      return spot ? [{ lat: spot.coordinates.lat, lng: spot.coordinates.lng }] : [];
    }),
  }));

  return (
    <section ref={sectionRef} className="vintage-section leather grain home-vintage" aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-content items-center gap-6 xl:grid-cols-12 xl:gap-8">
        <div className="xl:col-span-5">
          <p className="mb-4 font-display text-xl font-extrabold tracking-tight xl:text-2xl">
            Soul<span className="text-primary">Ride</span>
          </p>
          <div data-hero-title="">
            {bootTitle ? null : (
              <h1 id="hero-title" className="vintage-h1">
                {t("hero.line1")} {t("hero.line2")}
              </h1>
            )}
          </div>
        </div>
        <div className="leather-frame grain xl:col-span-7 xl:row-span-2">
          <span className="rivet left-2 top-2" aria-hidden="true" />
          <span className="rivet right-2 top-2" aria-hidden="true" />
          <span className="rivet bottom-2 left-2" aria-hidden="true" />
          <span className="rivet bottom-2 right-2" aria-hidden="true" />
          <PhysicalMap
            pins={pins}
            twine={twine}
            label={t("map.countryAria")}
            attribution={t("map.osmCredit")}
            linkedPlacesLabel={t("map.linkedPlaces")}
            places={pins.map((pin) => ({ id: pin.id, href: pin.href, label: pin.label }))}
          />
          <div className="pointer-events-none absolute right-8 top-8 hidden opacity-30 xl:block" aria-hidden="true">
            <CompassRose size={88} />
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row xl:col-span-5">
          <Link to="/routes" className="btn-ember w-full sm:w-auto">
            {t("hero.cta")}
          </Link>
          <Link to={passportTo} className="btn-brass w-full sm:w-auto">
            {t("hero.passport")}
          </Link>
        </div>
      </div>
    </section>
  );
}
