import { monthInitial } from "../dashboard";
import type { Lang } from "@/lib/content/types";

export function SeasonStrip({ lang, months }: { lang: Lang; months: number[] }) {
  const active = new Set(months);
  return (
    <div className="mt-3 grid grid-cols-12 gap-0.5" aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => {
        const month = index + 1;
        const on = active.has(month);
        return (
          <div key={month} className="flex flex-col items-center gap-1">
            <span className={on ? "h-6 w-full rounded-sm bg-accent" : "h-6 w-full rounded-sm border border-input"} />
            <span className="text-center text-caption text-muted-foreground">{monthInitial(lang, month)}</span>
          </div>
        );
      })}
    </div>
  );
}
