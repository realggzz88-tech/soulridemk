import { useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { useLang } from "@/features/shell/lang";
import { translate } from "./copy";
import { difficultyLabel, formatDuration, formatStats, regionLabel, routeTagline, routeTitle } from "./format";
import type { RouteListItem } from "./model";
import { Stamp } from "@/features/vintage/Stamp";

const focal: Record<string, string> = {
  "eastern-waterfalls-loop": "50% 45%",
  "western-lakes-tour": "50% 60%",
  "central-canyon-ride": "50% 50%",
  "northern-mountain-pass": "50% 40%",
  "southern-winery-escape": "50% 50%",
  "pelister-peaks-hike": "50% 55%",
  "prespa-hidden-shores": "50% 50%",
};

interface RouteCardProps {
  item: RouteListItem;
  priority?: boolean;
  forceFail?: boolean;
  reuseBootPhoto?: boolean;
}

export function RouteCard({ item, priority = false, forceFail = false, reuseBootPhoto = false }: RouteCardProps) {
  const { lang } = useLang();
  const [failed, setFailed] = useState(forceFail);
  const title = routeTitle(lang, item.id);
  const unavailable = translate(lang, "common.photoUnavailable");
  const src = `${import.meta.env.BASE_URL}img/routes/${item.id}.webp`;
  const showFail = failed || forceFail;
  const photo =
    showFail || reuseBootPhoto ? null : (
      <img
        src={src}
        alt={title}
        width={800}
        height={450}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        {...(priority ? { fetchpriority: "high" } : { fetchpriority: "auto" })}
        sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
        onError={() => setFailed(true)}
        style={{ objectPosition: focal[item.id] ?? "50% 50%" }}
        className="h-full w-full object-cover"
      />
    );

  return (
    <Link
      to={`/routes/${item.id}`}
      className="ticket ticket-link paper grain group flex min-w-0 flex-col overflow-hidden no-underline outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[16/9] bg-[hsl(var(--paper-aged))]" data-route-hero={priority ? "true" : undefined}>
        {showFail ? (
          <div
            role="img"
            aria-label={`${unavailable}. ${title}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-ink-muted"
          >
            <ImageOff aria-hidden className="h-6 w-6" />
            <span className="px-4 text-center text-[13px] font-medium">{unavailable}</span>
          </div>
        ) : (
          photo
        )}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <div className="flex flex-wrap gap-2">
          <Stamp rotate={-3}>{difficultyLabel(lang, item.difficulty)}</Stamp>
          <Stamp tone="teal" rotate={3}>
            {formatDuration(lang, item)}
          </Stamp>
        </div>
        <h2 className="vintage-card-title">{title}</h2>
        <p className="line-clamp-2 text-sm" style={{ color: "#5A4A3C" }}>
          {routeTagline(lang, item.id)}
        </p>
        <p className="text-sm" style={{ color: "#5A4A3C" }}>
          {regionLabel(lang, item.region)}
        </p>
        <p className="vintage-data mt-0.5 border-t border-[#8C6A3A]/40 pt-2.5" style={{ color: "#5A4A3C" }}>
          {formatStats(lang, item)}
        </p>
      </div>
    </Link>
  );
}
