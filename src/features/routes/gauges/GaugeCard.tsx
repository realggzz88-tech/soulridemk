import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GaugeCard({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card p-4 shadow-md md:p-5",
        className,
      )}
    >
      <figcaption className="text-overline uppercase text-muted-foreground">{label}</figcaption>
      {children}
    </figure>
  );
}
