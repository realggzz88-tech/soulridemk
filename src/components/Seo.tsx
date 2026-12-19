import { useLayoutEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useLang } from "@/features/shell/lang";
import { PRODUCTION_ORIGIN, SHARE_IMAGE_URL } from "@/lib/site";

interface SeoProps {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

function documentTitle(title: string): string {
  return title.includes("SoulRide") ? title : `${title} · SoulRide`;
}

export default function Seo({ title, description, path, noindex = false }: SeoProps) {
  const { lang } = useLang();
  const fullTitle = documentTitle(title);
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${PRODUCTION_ORIGIN}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const locale = lang === "en" ? "en_US" : "mk_MK";
  const alternate = lang === "en" ? "mk_MK" : "en_US";

  useLayoutEffect(() => {
    document.querySelectorAll('link[rel="canonical"]').forEach((link) => link.remove());
    if (noindex) return;
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = url;
    document.head.appendChild(link);
  }, [url, noindex]);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:locale" content={locale} />
      <meta property="og:locale:alternate" content={alternate} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={SHARE_IMAGE_URL} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="SoulRide" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={SHARE_IMAGE_URL} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow" />
      )}
    </Helmet>
  );
}
