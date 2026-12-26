import { motion, useReducedMotion } from "framer-motion";
import { difficultyLabel } from "../format";
import { difficultyMeter } from "../dashboard";
import type { Lang } from "@/lib/content/types";
import type { RouteDifficulty } from "../model";

const CX = 110;
const CY = 115;
const R = 84;

function polar(angleFromVertical: number, radius = R) {
  const rad = ((angleFromVertical - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

function arcPath(start: number, end: number) {
  const [x1, y1] = polar(start);
  const [x2, y2] = polar(end);
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
}

const ZONES = [
  { start: -90, end: -34, className: "stroke-difficulty-easy" },
  { start: -28, end: 28, className: "stroke-difficulty-moderate" },
  { start: 34, end: 90, className: "stroke-difficulty-challenging" },
] as const;

const NEEDLE = [-62, 0, 62] as const;
const BARS = ["▮▯▯", "▮▮▯", "▮▮▮"] as const;
const LEVELS: RouteDifficulty[] = ["Easy", "Moderate", "Challenging"];

export function RevMeter({
  lang,
  difficulty,
  label,
  valueText,
}: {
  lang: Lang;
  difficulty: RouteDifficulty;
  label: string;
  valueText: string;
}) {
  const reduce = useReducedMotion();
  const meter = difficultyMeter(difficulty);
  const angle = NEEDLE[meter.zone];

  return (
    <div
      className="mt-2 flex flex-1 flex-col items-center justify-center"
      role="meter"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={3}
      aria-valuenow={meter.now}
      aria-valuetext={valueText}
    >
      <svg viewBox="0 0 220 130" className="h-[120px] w-full max-w-[280px] xl:h-[220px]" aria-hidden="true">
        {ZONES.map((zone, index) => (
          <path
            key={zone.className}
            d={arcPath(zone.start, zone.end)}
            fill="none"
            className={zone.className}
            strokeWidth="14"
            strokeLinecap="butt"
            opacity={index === meter.zone ? 1 : 0.35}
          />
        ))}
        <motion.line
          x1={CX}
          y1={CY}
          x2={CX}
          y2={CY - (R - 18)}
          className="stroke-foreground"
          strokeWidth="3"
          strokeLinecap="round"
          initial={reduce ? false : { rotate: -90 }}
          animate={{ rotate: angle }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 14 }}
          style={{ originX: `${CX}px`, originY: `${CY}px` }}
        />
      </svg>
      <p className="font-mono text-2xl tracking-[0.3em] text-foreground" aria-hidden="true">
        {BARS[meter.zone]}
      </p>
      <p className="mt-2 text-h3 font-semibold text-foreground">{difficultyLabel(lang, difficulty)}</p>
      <div className="mt-3 flex w-full justify-between text-body-sm font-semibold">
        {LEVELS.map((level) => (
          <span
            key={level}
            className={level === difficulty ? "text-foreground underline underline-offset-4" : "text-muted-foreground"}
          >
            {difficultyLabel(lang, level)}
          </span>
        ))}
      </div>
    </div>
  );
}
