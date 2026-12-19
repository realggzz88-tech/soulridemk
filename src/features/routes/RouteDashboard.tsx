import { Fuel, Thermometer } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWeather } from "@/hooks/use-weather";
import { useRoute, useRoutes, useSpot } from "@/lib/content";
import { isOpenWeatherConfigured } from "@/lib/public-env";
import { fill } from "@/locales/interface";
import { usePhrase } from "@/locales/phrase";
import { useLang } from "@/features/shell/lang";
import { difficultyLabel, formatStops, surfaceLabel } from "./format";
import {
  computeScales,
  formatNumber,
  monthName,
  toDashboard,
  type DashboardModel,
} from "./dashboard";
import { ArcDial } from "./gauges/ArcDial";
import { BandGauge } from "./gauges/BandGauge";
import { GaugeCard } from "./gauges/GaugeCard";
import { RevMeter } from "./gauges/RevMeter";
import { SeasonStrip } from "./gauges/SeasonStrip";
import { StopsPips } from "./gauges/StopsPips";
import { SurfaceStrip } from "./gauges/SurfaceStrip";
import { TextTile } from "./gauges/TextTile";

const TILE = {
  rev: "col-span-2 min-h-[200px] md:col-span-3 md:min-h-[220px] xl:col-span-6 xl:col-start-4 xl:row-span-2 xl:row-start-1 xl:min-h-[420px]",
  distance: "col-span-1 min-h-[184px] md:col-span-3 md:min-h-[220px] xl:col-span-3 xl:col-start-1 xl:row-start-1 xl:min-h-[204px]",
  duration: "col-span-1 min-h-[184px] md:col-span-2 md:min-h-[132px] xl:col-span-3 xl:col-start-1 xl:row-start-2 xl:min-h-[204px]",
  elevation: "col-span-2 min-h-[132px] md:col-span-4 md:min-h-[132px] xl:col-span-3 xl:col-start-10 xl:row-start-1 xl:min-h-[204px]",
  surface: "col-span-1 min-h-[112px] md:col-span-3 xl:col-span-3 xl:col-start-10 xl:row-start-2",
  stops: "col-span-1 min-h-[112px] md:col-span-3 xl:col-span-2",
  season: "col-span-2 min-h-[112px] md:col-span-6 xl:col-span-4",
  fuel: "col-span-2 min-h-[96px] md:col-span-3 xl:col-span-3",
  weather: "col-span-2 min-h-[96px] md:col-span-3 xl:col-span-3",
};

function durationVisible(lang: "mk" | "en", min: number, max: number): string {
  if (min === max) return lang === "mk" ? `${min} ч` : `${min} h`;
  return lang === "mk" ? `${min}–${max} ч` : `${min}–${max} h`;
}

function DashboardSkeleton({ weather }: { weather: boolean }) {
  const tiles = weather ? TILE : { ...TILE, weather: undefined };
  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-6 md:gap-4 xl:grid-cols-12">
      {Object.values(tiles)
        .filter((className): className is string => Boolean(className))
        .map((className) => (
          <Skeleton key={className} className={className} />
        ))}
    </div>
  );
}

function ConditionsTile({ lat, lng }: { lat: number; lng: number }) {
  const t = usePhrase();
  const { lang } = useLang();
  const { weather } = useWeather(lat, lng);
  if (!weather) return null;
  const temp = formatNumber(lang, weather.temp);
  const wind = formatNumber(lang, Math.round(weather.windSpeed));
  return (
    <TextTile label={t("detail.dash.now")} icon={<Thermometer />} className={TILE.weather}>
      <p>
        {temp} °C · {wind} {lang === "mk" ? "м/с" : "m/s"}
      </p>
      <p className="sr-only">{fill(t("detail.dash.srNow"), { temp, wind })}</p>
    </TextTile>
  );
}

function Tiles({ model, weatherSlug }: { model: DashboardModel; weatherSlug?: string }) {
  const t = usePhrase();
  const { lang } = useLang();
  const unitKm = lang === "mk" ? "км" : "km";
  const unitM = lang === "mk" ? "м" : "m";
  const weatherOn = isOpenWeatherConfigured();
  const stop = useSpot(weatherOn ? weatherSlug : undefined);

  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-6 md:gap-4 xl:grid-cols-12">
      <GaugeCard label={t("detail.dash.difficulty")} className={TILE.rev}>
        <RevMeter
          lang={lang}
          difficulty={model.difficulty}
          label={t("detail.dash.difficulty")}
          valueText={fill(t("detail.dash.srDifficulty"), {
            label: difficultyLabel(lang, model.difficulty),
            now: model.difficulty === "Easy" ? 1 : model.difficulty === "Moderate" ? 2 : 3,
          })}
        />
      </GaugeCard>

      {model.distanceKm != null ? (
        <GaugeCard label={t("detail.dash.distance")} className={TILE.distance}>
          <ArcDial
            distanceKm={model.distanceKm}
            scaleMaxKm={model.scales.distanceKm}
            lang={lang}
            unit={unitKm}
            scaleLabel={fill(t("detail.dash.scale"), { max: formatNumber(lang, model.scales.distanceKm) })}
          />
          <p className="sr-only">{fill(t("detail.dash.srDistance"), { n: formatNumber(lang, model.distanceKm) })}</p>
        </GaugeCard>
      ) : null}

      {model.duration ? (
        <GaugeCard label={t("detail.dash.duration")} className={TILE.duration}>
          <p className="mt-3 font-mono text-4xl font-medium tabular-nums text-foreground">
            {durationVisible(lang, model.duration.min, model.duration.max)}
          </p>
          <BandGauge
            start={model.duration.min}
            end={model.duration.max}
            scaleMax={model.scales.durationHours}
            startLabel="0"
            endLabel={String(model.scales.durationHours)}
            tone="primary"
          />
          <p className="sr-only">
            {model.duration.min === model.duration.max
              ? fill(t("detail.dash.srDurationOne"), { n: model.duration.min })
              : fill(t("detail.dash.srDuration"), { min: model.duration.min, max: model.duration.max })}
          </p>
        </GaugeCard>
      ) : null}

      {model.elevation ? (
        <GaugeCard label={t("detail.dash.elevation")} className={TILE.elevation}>
          <p className="mt-3 font-mono text-4xl font-medium tabular-nums text-foreground">
            {formatNumber(lang, model.elevation.minM)} – {formatNumber(lang, model.elevation.maxM)}
            <span className="ml-1 text-body-sm text-muted-foreground">{unitM}</span>
          </p>
          <p className="mt-1 text-body-sm text-muted-foreground">
            {t("detail.dash.range")} {formatNumber(lang, model.elevation.rangeM)} {unitM}
          </p>
          <BandGauge
            start={model.elevation.minM}
            end={model.elevation.maxM}
            scaleMax={model.scales.elevationM}
            startLabel={formatNumber(lang, 0)}
            endLabel={formatNumber(lang, model.scales.elevationM)}
            tone="accent"
          />
          <p className="sr-only">
            {fill(t("detail.dash.srElevation"), {
              min: formatNumber(lang, model.elevation.minM),
              max: formatNumber(lang, model.elevation.maxM),
              range: formatNumber(lang, model.elevation.rangeM),
            })}
          </p>
        </GaugeCard>
      ) : null}
      {!model.elevation && model.elevationRaw ? (
        <TextTile label={t("detail.dash.elevation")} icon={<Thermometer />} className={TILE.elevation}>
          {model.elevationRaw}
        </TextTile>
      ) : null}

      {model.surface ? (
        <GaugeCard label={t("detail.dash.surface")} className={TILE.surface}>
          <SurfaceStrip lang={lang} surface={model.surface} />
          <p className="mt-2 text-body text-foreground">{surfaceLabel(lang, model.surface)}</p>
          <p className="sr-only">{fill(t("detail.dash.srSurface"), { surface: surfaceLabel(lang, model.surface) })}</p>
        </GaugeCard>
      ) : null}
      {!model.surface && model.roadRaw ? (
        <TextTile label={t("detail.dash.surface")} icon={<Thermometer />} className={TILE.surface}>
          {model.roadRaw}
        </TextTile>
      ) : null}

      {model.stops > 0 ? (
        <GaugeCard label={t("map.stops")} className={TILE.stops}>
          <p className="mt-3 font-mono text-4xl font-medium tabular-nums text-foreground">{formatStops(lang, model.stops)}</p>
          <StopsPips stops={model.stops} />
          <p className="sr-only">{fill(t("detail.dash.srStops"), { n: model.stops })}</p>
        </GaugeCard>
      ) : null}

      {model.season ? (
        <GaugeCard label={t("detail.dash.season")} className={TILE.season}>
          <p className="mt-3 text-body text-foreground">
            {model.season.yearRound
              ? t("detail.dash.yearRound")
              : `${monthName(lang, model.season.startMonth)} – ${monthName(lang, model.season.endMonth)}`}
          </p>
          {model.season.note ? <p className="mt-1 text-body-sm text-muted-foreground">{model.season.note}</p> : null}
          <SeasonStrip lang={lang} months={model.season.months} />
          <p className="sr-only">
            {model.season.yearRound
              ? t("detail.dash.srSeasonYear")
              : fill(t("detail.dash.srSeason"), {
                  start: monthName(lang, model.season.startMonth),
                  end: monthName(lang, model.season.endMonth),
                })}
          </p>
        </GaugeCard>
      ) : null}
      {!model.season && model.seasonRaw ? (
        <TextTile label={t("detail.dash.season")} icon={<Thermometer />} className={TILE.season}>
          {model.seasonRaw}
        </TextTile>
      ) : null}

      {model.fuel ? (
        <TextTile label={t("detail.dash.fuel")} icon={<Fuel />} className={TILE.fuel}>
          {model.fuel}
        </TextTile>
      ) : null}

      {weatherOn && stop.data ? <ConditionsTile lat={stop.data.lat} lng={stop.data.lng} /> : null}
    </div>
  );
}

export function RouteDashboard({ slug }: { slug: string | undefined }) {
  const t = usePhrase();
  const { lang } = useLang();
  const routeQuery = useRoute(slug);
  const routesQuery = useRoutes();
  const weatherOn = isOpenWeatherConfigured();

  if (routeQuery.isError) {
    return (
      <section className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:px-8" aria-labelledby="dash-title">
        <h2 id="dash-title" className="mb-4 font-display text-h2">{t("detail.dash.title")}</h2>
        <Alert variant="destructive">
          <AlertTitle>{t("detail.dash.error")}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" className="mt-3 min-h-11" onClick={() => routeQuery.refetch()}>
              {t("detail.dash.retry")}
            </Button>
          </AlertDescription>
        </Alert>
      </section>
    );
  }

  if (routeQuery.isPending || !routeQuery.data) {
    return (
      <section className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:px-8" aria-labelledby="dash-title" aria-busy="true">
        <h2 id="dash-title" className="mb-4 font-display text-h2">{t("detail.dash.title")}</h2>
        <p className="sr-only">{t("detail.dash.loading")}</p>
        <DashboardSkeleton weather={weatherOn} />
      </section>
    );
  }

  const scales = computeScales(routesQuery.data ?? [routeQuery.data]);
  const model = toDashboard(routeQuery.data, lang, scales);
  const hasTile = Boolean(
    model.distanceKm != null ||
      model.duration ||
      model.elevation ||
      model.elevationRaw ||
      model.surface ||
      model.roadRaw ||
      model.stops ||
      model.season ||
      model.seasonRaw ||
      model.fuel,
  );

  return (
    <section className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:px-8" aria-labelledby="dash-title">
      <h2 id="dash-title" className="mb-4 font-display text-h2">{t("detail.dash.title")}</h2>
      {hasTile ? (
        <Tiles model={model} weatherSlug={routeQuery.data.stops[0]?.spotSlug} />
      ) : (
        <Alert>
          <AlertTitle>{t("detail.dash.empty")}</AlertTitle>
        </Alert>
      )}
    </section>
  );
}
