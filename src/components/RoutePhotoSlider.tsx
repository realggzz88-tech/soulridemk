import { fill } from "@/locales/interface";
import { usePhrase } from "@/locales/phrase";
import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Photo } from "@/lib/content";
import { SmartImage } from "./SmartImage";

interface RoutePhoto {
  photo: Photo;
  title: string;
  caption: string;
}

interface RoutePhotoSliderProps {
  photos: RoutePhoto[];
  routeTitle: string;
}

const RoutePhotoSlider = ({ photos, routeTitle }: RoutePhotoSliderProps) => {
  const t = usePhrase();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const holdBootHero = typeof document !== "undefined" && Boolean(document.getElementById("boot-route-hero"));

  useLayoutEffect(() => {
    const boot = document.getElementById("boot-route-hero");
    const slot = document.querySelector("[data-route-hero-slide]");
    if (boot && slot) {
      boot.style.position = "absolute";
      boot.style.inset = "0";
      boot.style.top = "0";
      boot.style.width = "100%";
      boot.style.height = "100%";
      boot.style.maxHeight = "none";
      boot.style.minHeight = "0";
      slot.appendChild(boot);
    }
    return () => document.getElementById("boot-route-hero")?.remove();
  }, []);

  const goToPrevious = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  }, [isTransitioning, photos.length]);

  const goToNext = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  }, [isTransitioning, photos.length]);

  // Reset transition lock
  useEffect(() => {
    const timer = setTimeout(() => setIsTransitioning(false), 600);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  // Auto-advance every 4 seconds
  useEffect(() => {
    if (isPaused || photos.length <= 1) return;
    const interval = setInterval(() => {
      if (!isTransitioning) goToNext();
    }, 4000);
    return () => clearInterval(interval);
  }, [isTransitioning, isPaused, goToNext, photos.length]);

  if (photos.length === 0) return null;

  const currentPhoto = photos[currentIndex];

  return (
    <section 
      className="relative w-full h-[50vh] min-h-[350px] max-h-[500px] overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Photo Slides */}
      {photos.map((photo, index) => (
        <div
          key={`${photo.photo.key}-${index}`}
          className={cn(
            "absolute inset-0 transition-all duration-[800ms] ease-out",
            index === currentIndex ? "opacity-100" : "opacity-0"
          )}
          data-route-hero-slide={index === 0 ? "true" : undefined}
        >
          {(index === currentIndex || index === 0) && !(index === 0 && holdBootHero) && (
            <SmartImage
              photo={photo.photo}
              alt={photo.title}
              variant="hero"
              priority={index === 0}
              imgStyle={{ filter: "brightness(0.5) contrast(1.1) saturate(0.9)" }}
            />
          )}
        </div>
      ))}

      {/* Dark Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(220_25%_6%/0.7)] via-transparent to-[hsl(220_20%_8%/0.9)] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
      
      {/* Vignette */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, hsl(220 20% 5% / 0.5) 100%)'
        }}
      />

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-4">
        {/* {t("profile.routeTitle")} */}
        <p 
          className="text-xs md:text-sm uppercase tracking-[0.3em] mb-3"
          style={{ 
            color: 'hsl(160 35% 50%)',
            textShadow: '0 0 20px hsl(160 40% 35% / 0.4)'
          }}
        >
          {routeTitle}
        </p>
        
        {/* Photo Caption - Poetic */}
        <p 
          className={cn(
            "font-display text-xl sm:text-2xl md:text-3xl lg:text-4xl tracking-wider text-center max-w-3xl transition-all duration-600",
            isTransitioning ? "opacity-0 translate-y-3" : "opacity-100 translate-y-0"
          )}
          style={{ 
            color: 'hsl(40 20% 92%)',
            textShadow: '0 0 30px hsl(32 50% 40% / 0.3), 0 4px 20px hsl(0 0% 0% / 0.5)'
          }}
        >
          {currentPhoto.caption}
        </p>
        
        {/* Spot Name */}
        <p 
          className={cn(
            "text-sm md:text-base mt-3 italic transition-all duration-600 delay-75",
            isTransitioning ? "opacity-0 translate-y-3" : "opacity-100 translate-y-0"
          )}
          style={{ 
            color: 'hsl(32 45% 60%)',
            textShadow: '0 2px 10px hsl(0 0% 0% / 0.4)'
          }}
        >
          — {currentPhoto.title}
        </p>
      </div>

      {/* Navigation Arrows */}
      {photos.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-[hsl(220_20%_10%/0.5)] backdrop-blur-sm border border-[hsl(0_0%_100%/0.1)] text-[hsl(0_0%_90%)] hover:bg-[hsl(220_20%_15%/0.7)] hover:border-[hsl(32_50%_50%/0.3)] transition-all duration-300"
            aria-label={t("carousel.previous")}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-[hsl(220_20%_10%/0.5)] backdrop-blur-sm border border-[hsl(0_0%_100%/0.1)] text-[hsl(0_0%_90%)] hover:bg-[hsl(220_20%_15%/0.7)] hover:border-[hsl(32_50%_50%/0.3)] transition-all duration-300"
            aria-label={t("carousel.next")}
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Pagination Dots */}
      {photos.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {photos.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (!isTransitioning) {
                  setIsTransitioning(true);
                  setCurrentIndex(index);
                }
              }}
              className={cn(
                "rounded-full transition-all duration-300",
                index === currentIndex
                  ? "h-2 w-6 bg-[#F47434]"
                  : "h-2 w-2 bg-[#C9A66B]/70 hover:bg-[#C9A66B]"
              )}
              aria-label={fill(t("carousel.goToPhoto"), { n: index + 1 })}
            />
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {photos.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[hsl(0_0%_100%/0.1)] z-20 overflow-hidden">
          <div 
            key={`progress-${currentIndex}-${isPaused}`}
            className="h-full bg-gradient-to-r from-[hsl(160_40%_45%)] to-[hsl(32_55%_50%)]"
            style={{ 
              width: isPaused ? '100%' : '0%',
              animation: isPaused ? 'none' : 'route-slider-progress 4s linear forwards'
            }}
          />
        </div>
      )}

      <style>{`
        @keyframes route-slider-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
};

export default RoutePhotoSlider;
