import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { usePhrase } from "@/locales/phrase";

const heroBase = import.meta.env.BASE_URL;
const heroSmall = `${heroBase}hero/bg-800.webp`;
const heroLarge = `${heroBase}hero/bg-1600.webp`;

const HeroSection = () => {
  const t = usePhrase();
  const sectionRef = useRef<HTMLElement>(null);
  const [bootHero] = useState(() => typeof document !== "undefined" && Boolean(document.getElementById("boot-hero")));

  useLayoutEffect(() => {
    const img = document.getElementById("boot-hero");
    const section = sectionRef.current;
    if (img && section) {
      img.className = "hero-img";
      img.setAttribute("alt", "");
      img.removeAttribute("style");
      if (img.parentElement !== section) section.prepend(img);
    }
    document.getElementById("boot-copy")?.remove();
  }, []);

  return (
    <section ref={sectionRef} className="hero dark" aria-labelledby="hero-title">
      {bootHero ? null : (
        <img
          className="hero-img"
          src={heroSmall}
          srcSet={`${heroSmall} 800w, ${heroLarge} 1600w`}
          sizes="100vw"
          alt=""
          width={1920}
          height={1080}
          decoding="async"
          ref={(node) => node?.setAttribute("fetchpriority", "high")}
        />
      )}
      <div className="hero-night" aria-hidden="true" />
      <div className="hero-light" aria-hidden="true">
        <div className="hero-beam" />
        <div className="hero-bloom" />
        <div className="hero-hit" />
      </div>
      <div className="hero-copy">
        <h1 id="hero-title" className="hero-title">
          <span>{t("hero.line1")}</span>
          <span>{t("hero.line2")}</span>
        </h1>
        <p className="hero-tag">{t("hero.tagline")}</p>
        <div className="hero-cta">
          <Button asChild size="lg" className="h-12 rounded-full px-7 text-[15px] font-bold">
            <Link to="/routes">{t("hero.cta")}</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 rounded-full border-foreground/50 bg-scrim/70 px-7 text-[15px] font-semibold text-foreground hover:bg-scrim/80 hover:text-foreground"
          >
            <Link to="/chat">{t("hero.join")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
