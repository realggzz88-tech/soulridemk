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
        "leather-panel grain relative flex flex-col justify-between overflow-hidden p-4 md:p-5",
        className,
      )}
    >
      <figcaption className="text-overline uppercase text-muted-foreground">{label}</figcaption>
      {children}
    </figure>
  );
}
