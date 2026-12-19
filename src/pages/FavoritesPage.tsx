import { usePhrase } from "@/locales/phrase";
import { Link } from "react-router-dom";
import { useFavorites } from "@/hooks/use-favorites";
import { useUiSpots } from "@/lib/content";
import Seo from "@/components/Seo";
import { favoritesSeo, seoLine } from "@/lib/seo";
import { useLang } from "@/features/shell/lang";

const FavoritesPage = () => {
  const t = usePhrase();
  const { lang } = useLang();
  const { favorites } = useFavorites();
  const spots = useUiSpots();
  const saved = spots.filter((spot) => favorites.includes(spot.id));

  return (
    <div className="mx-auto w-full max-w-content px-4 py-8 sm:px-6 lg:px-8">
      <Seo title={seoLine(lang, favoritesSeo.title)} description={seoLine(lang, favoritesSeo.description)} path={favoritesSeo.path} noindex />
      <h1 className="font-display text-[31px] font-extrabold text-foreground">{t("favorites.title")}</h1>
      {saved.length === 0 ? (
        <div className="mt-10 flex max-w-md flex-col items-start gap-4">
          <p className="text-muted-foreground">{t("favorites.empty")}</p>
          <Link to="/spots" className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-primary-foreground">
            {t("favorites.browse")}
          </Link>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {saved.map((spot) => (
            <li key={spot.id}>
              <Link to={`/spots/${spot.id}`} className="inline-flex min-h-11 items-center text-foreground underline-offset-4 hover:underline">
                {spot.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FavoritesPage;
