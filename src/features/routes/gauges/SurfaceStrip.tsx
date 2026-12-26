import { surfaceLabel } from "../format";
import type { Lang } from "@/lib/content/types";
import type { Surface } from "../model";

const SURFACES: Surface[] = ["asphalt", "mixed", "gravel"];

export function SurfaceStrip({ lang, surface }: { lang: Lang; surface: Surface }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {SURFACES.map((item) => {
        const active = item === surface;
        return (
          <span
            key={item}
            className={
              active
                ? "inline-flex min-h-11 items-center rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground"
                : "inline-flex min-h-11 items-center rounded-full border border-input bg-transparent px-3 text-sm text-muted-foreground"
            }
          >
            {surfaceLabel(lang, item)}
          </span>
        );
      })}
    </div>
  );
}
