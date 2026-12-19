import { Link } from "react-router-dom";
import { useLang } from "@/features/shell/lang";
import { routeFacts, routeText } from "@/lib/place-copy";
import { useUiRoute } from "@/lib/content";
import { difficultyLabel } from "@/features/routes/format";
import { Stamp } from "@/features/vintage/Stamp";
import { usePhrase } from "@/locales/phrase";

export function RouteTicket({
  slug,
  comingSoon = false,
  inSeason = false,
  large = false,
}: {
  slug: string;
  comingSoon?: boolean;
  inSeason?: boolean;
  large?: boolean;
}) {
  const route = useUiRoute(slug);
  const { lang } = useLang();
  const t = usePhrase();
  if (!route) return null;
  const text = routeText(route.id, lang, route);
  const facts = routeFacts(route.id, lang, route);
  const photo = `${import.meta.env.BASE_URL}img/routes/${route.id}.webp`;

  return (
    <Link
      to={`/routes/${route.id}`}
      className={`ticket ticket-link paper grain flex min-h-[48px] flex-col overflow-hidden no-underline ${large ? "md:flex-row" : ""}`}
    >
      <img
        src={photo}
        alt={text.title}
        width={800}
        height={450}
        loading="lazy"
        decoding="async"
        className={`object-cover ${large ? "h-44 w-full md:h-auto md:min-h-[220px] md:w-[38%]" : "h-36 w-full"}`}
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap gap-2">
          <Stamp rotate={-3}>{difficultyLabel(lang, route.difficulty)}</Stamp>
          {inSeason && (
            <Stamp tone="teal" rotate={3}>
              {t("home.inSeasonStamp")}
            </Stamp>
          )}
          {comingSoon && (
            <Stamp tone="teal" rotate={2}>
              {t("home.comingSoon")}
            </Stamp>
          )}
        </div>
        <h3 className="vintage-card-title">{text.title}</h3>
        <p className="vintage-note" style={{ color: "#5A4A3C" }}>
          {text.tagline}
        </p>
        <p className="vintage-data mt-auto" style={{ color: "#5A4A3C" }}>
          {facts.distance} · {facts.duration} · {route.spotIds.length} {t("home.places")}
        </p>
        {large && (
          <p className="vintage-body text-sm" style={{ color: "#5A4A3C" }}>
            {facts.routeDetails.elevation} · {facts.routeDetails.bestSeason}
          </p>
        )}
      </div>
      {large && (
        <div className="ticket__stub flex w-full flex-col justify-center gap-3 p-4 md:w-[22%]">
          <Stamp rotate={2}>{`${route.spotIds.length} ${t("home.places")}`}</Stamp>
          <p className="vintage-data" style={{ color: "#5A4A3C" }}>
            {t("home.viewRoute")}
          </p>
        </div>
      )}
    </Link>
  );
}
