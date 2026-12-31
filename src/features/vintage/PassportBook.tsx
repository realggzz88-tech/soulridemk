import { fill } from "@/locales/interface";
import { useLang } from "@/features/shell/lang";
import { usePhrase } from "@/locales/phrase";

export const PASSPORT_STAMPS = [
  { id: "ohrid", mk: "ОХРИД", en: "OHRID", nameMk: "Охрид", nameEn: "Ohrid", shape: "circle", tone: "ember", rot: -7, art: "waves" },
  { id: "mavrovo", mk: "МАВРОВО", en: "MAVROVO", nameMk: "Маврово", nameEn: "Mavrovo", shape: "hex", tone: "teal", rot: 5, art: "pine" },
  { id: "matka", mk: "МАТКА", en: "MATKA", nameMk: "Матка", nameEn: "Matka", shape: "shield", tone: "ember", rot: -3, art: "canyon" },
  { id: "pelister", mk: "ПЕЛИСТЕР", en: "PELISTER", nameMk: "Пелистер", nameEn: "Pelister", shape: "square", tone: "teal", rot: 6, art: "peak" },
  { id: "kokino", mk: "КОКИНО", en: "KOKINO", nameMk: "Кокино", nameEn: "Kokino", shape: "circle", tone: "ember", rot: -5, art: "sun" },
] as const;

function StampArt({ art }: { art: (typeof PASSPORT_STAMPS)[number]["art"] }) {
  if (art === "waves") {
    return <path d="M6 24 C12 16, 18 30, 24 22 C30 14, 36 28, 42 20 M8 32 C14 26, 20 36, 26 30 C32 24, 38 34, 42 28" fill="none" stroke="currentColor" strokeWidth="2.6" />;
  }
  if (art === "pine") {
    return <path d="M24 6 L34 20 H14 Z M24 16 L36 32 H12 Z M24 32 V40" fill="none" stroke="currentColor" strokeWidth="2.6" />;
  }
  if (art === "canyon") {
    return <path d="M8 36 L16 10 L24 26 L32 8 L40 36" fill="none" stroke="currentColor" strokeWidth="2.6" />;
  }
  if (art === "peak") {
    return <path d="M6 36 L18 12 L26 24 L34 8 L44 36" fill="none" stroke="currentColor" strokeWidth="2.6" />;
  }
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2.6">
      <circle cx="24" cy="16" r="7" />
      <path d="M24 4 V1 M24 31 V28 M12 16 H8 M40 16 H36" />
      <path d="M10 38 H18 L22 34 H30 L34 38 H40" />
    </g>
  );
}

export function PassportBook({
  preview = false,
  ownerName,
  earnedIds = [],
}: {
  preview?: boolean;
  ownerName?: string | null;
  earnedIds?: readonly string[];
}) {
  const { lang } = useLang();
  const t = usePhrase();
  const earned = new Set(earnedIds);
  const earnedCount = PASSPORT_STAMPS.filter((stamp) => earned.has(stamp.id)).length;

  return (
    <div className={`leather-wallet${preview ? " leather-wallet--preview" : ""}`}>
      {preview ? <p className="leather-wallet__preview">{t("passport.preview")}</p> : null}
      <div className="leather-wallet__spread">
        <div className="leather-wallet__cover">
          <svg className="leather-wallet__emboss" viewBox="0 0 88 48" aria-hidden="true">
            <path d="M4 36 L22 12 L34 28 L46 8 L64 36" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="70" cy="34" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="82" cy="34" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M70 34 L76 22 H82 L84 34" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <p className="passport-title">{t("passport.cover")}</p>
          <p className="vintage-note">{t("passport.subtitle")}</p>
          <p className={`leather-wallet__owner${ownerName ? "" : " leather-wallet__owner--blank"}`}>
            {ownerName ?? ""}
          </p>
        </div>
        <div className="leather-wallet__page">
          <div className="leather-wallet__stamps">
            {PASSPORT_STAMPS.map((stamp) => {
              const isEarned = earned.has(stamp.id);
              const place = lang === "mk" ? stamp.nameMk : stamp.nameEn;
              return (
                <div
                  key={stamp.id}
                  className={`ink-stamp ink-stamp--${stamp.shape} ink-stamp--${stamp.tone}${isEarned ? " ink-stamp--earned" : ""}`}
                  style={{ transform: `rotate(${stamp.rot}deg)` }}
                  aria-label={isEarned ? place : `${place}, ${t("passport.unstamped")}`}
                >
                  <svg viewBox="0 0 48 44" aria-hidden="true">
                    <StampArt art={stamp.art} />
                  </svg>
                  <span>{lang === "mk" ? stamp.mk : stamp.en}</span>
                </div>
              );
            })}
          </div>
          <p className="leather-wallet__count">{fill(t("passport.count"), { n: earnedCount })}</p>
        </div>
      </div>
    </div>
  );
}
