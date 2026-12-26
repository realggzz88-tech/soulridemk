import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { formatNumber } from "../dashboard";
import type { Lang } from "@/lib/content/types";

const CIRCUMFERENCE = 502.65;
const ARC = 335.1;

export function ArcDial({
  distanceKm,
  scaleMaxKm,
  lang,
  unit,
  scaleLabel,
}: {
  distanceKm: number;
  scaleMaxKm: number;
  lang: Lang;
  unit: string;
  scaleLabel: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const fill = Math.max(0, Math.min(1, distanceKm / scaleMaxKm));
  const shown = reduce || inView || mounted ? fill : 0;

  return (
    <div className="mt-3 flex flex-col items-center">
      <svg ref={ref} viewBox="0 0 200 150" className="h-[132px] w-full max-w-[220px]" aria-hidden="true">
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          className="stroke-secondary"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${ARC} ${CIRCUMFERENCE}`}
          transform="rotate(150 100 100)"
        />
        <motion.circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          className="stroke-primary"
          strokeWidth="12"
          strokeLinecap="round"
          transform="rotate(150 100 100)"
          initial={reduce ? false : { strokeDasharray: `0 ${CIRCUMFERENCE}` }}
          animate={{ strokeDasharray: `${ARC * shown} ${CIRCUMFERENCE}` }}
          transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.2, 0, 0, 1] }}
        />
        <text x="19" y="142" textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">0</text>
        <text x="181" y="142" className="fill-muted-foreground font-mono text-[11px]">{formatNumber(lang, scaleMaxKm)}</text>
      </svg>
      <p className="font-mono text-4xl font-medium tabular-nums text-foreground">
        ~{formatNumber(lang, distanceKm)}
        <span className="ml-1 text-body-sm text-muted-foreground">{unit}</span>
      </p>
      <p className="mt-1 text-center text-caption text-muted-foreground">{scaleLabel}</p>
    </div>
  );
}
