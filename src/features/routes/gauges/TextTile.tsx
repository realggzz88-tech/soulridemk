import type { ReactNode } from "react";
import { GaugeCard } from "./GaugeCard";

export function TextTile({
  label,
  icon,
  className,
  children,
}: {
  label: string;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <GaugeCard label={label} className={className}>
      <div className="mt-3 flex items-start gap-2 text-body text-foreground">
        <span className="mt-0.5 text-accent [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
        <div>{children}</div>
      </div>
    </GaugeCard>
  );
}
