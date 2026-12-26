import { cn } from "@/lib/utils";

export function BandGauge({
  start,
  end,
  scaleMax,
  startLabel,
  endLabel,
  tone,
}: {
  start: number;
  end: number;
  scaleMax: number;
  startLabel: string;
  endLabel: string;
  tone: "primary" | "accent";
}) {
  const left = Math.max(0, Math.min(100, (start / scaleMax) * 100));
  const width = Math.max(0, Math.min(100 - left, ((end - start) / scaleMax) * 100));
  return (
    <div className="mt-4">
      <div className="relative h-3 rounded-full bg-secondary">
        <div
          className={cn("absolute inset-y-0 min-w-[6px] rounded-full", tone === "primary" ? "bg-primary" : "bg-accent")}
          style={{ left: `${left}%`, width: `${Math.max(width, 2)}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between font-mono text-caption tabular-nums text-muted-foreground">
        <span>{startLabel}</span>
        <span>{endLabel}</span>
      </div>
    </div>
  );
}
