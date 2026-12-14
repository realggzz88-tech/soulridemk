import { cn } from "@/lib/utils";
import { allTags, regions, type Region } from "@/lib/content";
import { Filter, MapPin } from "lucide-react";
import { usePhrase } from "@/locales/phrase";

interface TagFilterProps {
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  onClearAll: () => void;
  selectedRegion?: Region;
  onRegionChange?: (region: Region) => void;
}

const TagFilter = ({ 
  selectedTags, 
  onTagToggle, 
  onClearAll,
  selectedRegion = "All",
  onRegionChange
}: TagFilterProps) => {
  const t = usePhrase();
  const filterTags = ["Viewpoints", "Views", "Roads", "Nature", "Cultural", "Waterfalls", "Fortress", "Mountain", "Adventure", "Hidden Gem"];
  const regionLabel = (region: string) => (region === "All" ? t("spots.wholeCountry") : t(`spots.${region.toLowerCase()}`));

  return (
    <div className="relative space-y-4">
      {/* Region Filter */}
      {onRegionChange && (
        <div className="gradient-border rounded-xl p-[1px]">
          <div className="bg-card rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin size={18} className="text-soul-amber" />
                <span className="text-sm font-medium uppercase tracking-wider">{t("spots.region")}</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {regions.map((region) => (
                  <button
                    key={region}
                    onClick={() => onRegionChange(region)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
                      selectedRegion === region
                        ? "bg-primary text-primary-foreground shadow-glow"
                        : "bg-muted text-foreground border border-border/50 hover:bg-secondary"
                    )}
                  >
                    {regionLabel(region)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tag Filter */}
      <div className="gradient-border rounded-xl p-[1px]">
        <div className="bg-card rounded-xl p-4 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Label */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Filter size={18} />
              <span className="text-sm font-medium uppercase tracking-wider">{t("spots.filterBy")}</span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 flex-1">
              {filterTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => onTagToggle(tag)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
                    selectedTags.includes(tag)
                      ? "bg-earth-green text-primary-foreground shadow-[0_0_20px_hsl(var(--earth-green)/0.3)]"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/50"
                  )}
                >
                  {t(`tags.${tag}`)}
                </button>
              ))}
            </div>

            {/* Clear button */}
            {(selectedTags.length > 0 || selectedRegion !== "All") && (
              <button
                onClick={onClearAll}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
              >
                {t("spots.clearShort")}
              </button>
            )}
          </div>

          {/* Active filter indicator */}
          {(selectedTags.length > 0 || selectedRegion !== "All") && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                {t("spots.showing")}
                {selectedRegion !== "All" && (
                  <span> {t("spots.inRegion")} <span className="text-soul-amber">{regionLabel(selectedRegion)}</span></span>
                )}
                {selectedTags.length > 0 && (
                  <span>
                    {" "}{t("spots.withTags")}{" "}
                    {selectedTags.map((tag, i) => (
                      <span key={tag}>
                        <span className="text-earth-green-glow">{t(`tags.${tag}`)}</span>
                        {i < selectedTags.length - 1 && ", "}
                      </span>
                    ))}
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TagFilter;
