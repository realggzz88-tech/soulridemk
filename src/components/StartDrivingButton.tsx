import { fill } from "@/locales/interface";
import { usePhrase } from "@/locales/phrase";
import { useState } from "react";
import { Navigation, ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Skopje fallback coordinates
const SKOPJE_COORDS = { lat: 41.9981, lng: 21.4254 };

interface StartDrivingButtonProps {
  destinationLat: number;
  destinationLng: number;
  destinationName: string;
  className?: string;
  variant?: "primary" | "secondary" | "hero";
}

const StartDrivingButton = ({
  destinationLat,
  destinationLng,
  destinationName,
  className,
  variant = "primary",
}: StartDrivingButtonProps) => {
  const t = usePhrase();
  const [isLoading, setIsLoading] = useState(false);

  const openGoogleMaps = (originLat: number, originLng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destinationLat},${destinationLng}&travelmode=driving`;
    window.open(url, "_blank");
  };

  const handleStartDriving = async () => {
    setIsLoading(true);

    // Try to get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLoading(false);
          openGoogleMaps(position.coords.latitude, position.coords.longitude);
        },
        () => {
          // Permission denied or error - fallback to Skopje
          setIsLoading(false);
          openGoogleMaps(SKOPJE_COORDS.lat, SKOPJE_COORDS.lng);
        },
        { timeout: 5000, maximumAge: 60000 }
      );
    } else {
      // Geolocation not supported - fallback to Skopje
      setIsLoading(false);
      openGoogleMaps(SKOPJE_COORDS.lat, SKOPJE_COORDS.lng);
    }
  };

  const isHero = variant === "hero";
  const isPrimary = variant === "primary";

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <button
        onClick={handleStartDriving}
        disabled={isLoading}
        className={cn(
          "group relative inline-flex min-h-12 items-center gap-3",
          (isHero || isPrimary) && "btn-ember",
          variant === "secondary" && "btn-brass",
          "disabled:opacity-70 disabled:cursor-wait",
        )}
      >
        
        {/* Motorbike-inspired icon or navigation */}
        {isLoading ? (
          <Loader2 size={isHero ? 24 : 20} className="animate-spin" />
        ) : (
          <Navigation 
            size={isHero ? 24 : 20} 
            className={cn(
              "relative z-10 transition-transform duration-300",
              "group-hover:translate-x-0.5 group-hover:translate-y-[-1px]"
            )}
            style={{ 
              filter: isHero || isPrimary 
                ? "drop-shadow(0 2px 4px hsl(0 0% 0% / 0.3))" 
                : "drop-shadow(0 0 6px hsl(32 85% 52% / 0.5))" 
            }} 
          />
        )}
        
        <span className="relative z-10">
          {isLoading ? t("drive.locating") : t("drive.now")}
        </span>
        
        <ExternalLink 
          size={isHero ? 16 : 14} 
          className="relative z-10 opacity-60 group-hover:opacity-100 transition-opacity" 
        />
      </button>
      
      {/* Helper note */}
      {isHero && (
        <p className="text-xs text-muted-foreground/70 tracking-wide text-center">
          {t("drive.maps")}
        </p>
      )}
    </div>
  );
};

// Multi-stop version for routes with geolocation
interface StartRouteButtonProps {
  waypoints: Array<{ lat: number; lng: number; name: string }>;
  className?: string;
  variant?: "primary" | "hero";
}

export const StartRouteButton = ({ 
  waypoints, 
  className,
  variant = "hero" 
}: StartRouteButtonProps) => {
  const t = usePhrase();
  const [isLoading, setIsLoading] = useState(false);

  const openGoogleMapsRoute = (originLat: number, originLng: number) => {
    if (waypoints.length === 0) return;

    const destination = waypoints[waypoints.length - 1];
    const intermediateWaypoints = waypoints.slice(0, -1);
    
    let url = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destination.lat},${destination.lng}&travelmode=driving`;
    
    // Add intermediate waypoints (Google Maps supports up to 10)
    if (intermediateWaypoints.length > 0) {
      const waypointsParam = intermediateWaypoints
        .slice(0, 10) // Limit to 10 waypoints
        .map((wp) => `${wp.lat},${wp.lng}`)
        .join("|");
      url += `&waypoints=${encodeURIComponent(waypointsParam)}`;
    }
    
    window.open(url, "_blank");
  };

  const handleStartRoute = async () => {
    if (waypoints.length === 0) return;
    
    setIsLoading(true);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLoading(false);
          openGoogleMapsRoute(position.coords.latitude, position.coords.longitude);
        },
        () => {
          // Fallback to Skopje
          setIsLoading(false);
          openGoogleMapsRoute(SKOPJE_COORDS.lat, SKOPJE_COORDS.lng);
        },
        { timeout: 5000, maximumAge: 60000 }
      );
    } else {
      setIsLoading(false);
      openGoogleMapsRoute(SKOPJE_COORDS.lat, SKOPJE_COORDS.lng);
    }
  };

  const isHero = variant === "hero";

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <button
        onClick={handleStartRoute}
        disabled={isLoading}
        className={cn(
          "group relative inline-flex min-h-12 items-center gap-3",
          isHero || variant === "primary" ? "btn-ember" : "btn-brass",
          "disabled:opacity-70 disabled:cursor-wait",
        )}
      >
        
        {isLoading ? (
          <Loader2 size={isHero ? 24 : 20} className="animate-spin relative z-10" />
        ) : (
          <Navigation 
            size={isHero ? 24 : 20} 
            className="relative z-10 group-hover:translate-x-0.5 group-hover:translate-y-[-1px] transition-transform"
            style={{ filter: "drop-shadow(0 2px 4px hsl(0 0% 0% / 0.3))" }}
          />
        )}
        
        <span className="relative z-10">
          {isLoading 
            ? t("drive.locating")
            : fill(t("drive.journey"), { n: waypoints.length })
          }
        </span>
        
        <ExternalLink 
          size={isHero ? 16 : 14} 
          className="relative z-10 opacity-60 group-hover:opacity-100 transition-opacity" 
        />
      </button>
      
      {/* Helper note */}
      {isHero && (
        <p className="text-xs text-muted-foreground/70 tracking-wide text-center max-w-xs">
          {fill(t("drive.waypoints"), { n: waypoints.length })}
        </p>
      )}
    </div>
  );
};

export default StartDrivingButton;
