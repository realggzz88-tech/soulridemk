import { usePhrase } from "@/locales/phrase";

interface MapPlaceholderProps {
  onActivate: () => void;
  className?: string;
  busy?: boolean;
}

export function MapPlaceholder({
  onActivate,
  className = "h-56",
  busy = false,
}: MapPlaceholderProps) {
  const t = usePhrase();
  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden ${className}`}
      style={{
        background: "hsl(200 20% 8%)",
        border: "1px solid hsl(25 15% 18%)",
      }}
      aria-busy={busy}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm" style={{ color: "hsl(40 20% 82%)" }}>
          {busy ? t("map.loading") : t("map.deferred")}
        </p>
        {busy ? null : (
          <button type="button" className="btn-primary" onClick={onActivate}>
            {t("map.show")}
          </button>
        )}
      </div>
    </div>
  );
}
