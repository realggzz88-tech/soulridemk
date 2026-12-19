import { lazy, Suspense, useLayoutEffect } from "react";
import { useLang } from "@/features/shell/lang";
import { enhanceBootBanner } from "@/features/home/bootBanner";
import Seo from "@/components/Seo";
import { VintageBanner } from "@/features/home/VintageBanner";
import { DeferMount } from "@/components/DeferMount";
import { homeSeo } from "@/lib/seo";
import { usePhrase } from "@/locales/phrase";

const HomeSections = lazy(() => import("@/features/home/HomeSections").then((mod) => ({ default: mod.HomeSections })));

const HomePage = () => {
  const t = usePhrase();
  const { lang } = useLang();
  const boot = typeof document !== "undefined" && Boolean(document.getElementById("boot-copy"));
  useLayoutEffect(() => {
    enhanceBootBanner(lang, {
      title: `${t("hero.line1")} ${t("hero.line2")}`,
      cta: t("hero.cta"),
      passport: t("hero.passport"),
      mapLabel: t("map.countryAria"),
      attribution: t("map.osmCredit"),
      linkedPlaces: t("map.linkedPlaces"),
    });
  }, [t, lang]);
  return (
    <div className="min-h-screen vintage-page">
      <Seo title={t("seo.homeTitle")} description={t("seo.homeDescription")} path={homeSeo.path} />
      {boot ? null : <VintageBanner />}
      <DeferMount
        eager={import.meta.env.MODE === "test"}
        fallback={() => <div className="min-h-[40vh]" aria-hidden="true" />}
      >
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center text-sm" style={{ color: "hsl(30 10% 60%)" }}>
              {t("home.loading")}
            </div>
          }
        >
          <HomeSections />
        </Suspense>
      </DeferMount>
    </div>
  );
};

export default HomePage;
