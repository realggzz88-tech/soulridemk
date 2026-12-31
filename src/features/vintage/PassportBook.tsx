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

export function StampArt({ art }: { art: (typeof PASSPORT_STAMPS)[number]["art"] }) {
  if (art === "waves") {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M4 28 L12 16 L18 24 L26 12 L34 22 L44 14" />
        <path d="M8 32 C14 28, 18 34, 24 30 C30 26, 34 33, 42 29" />
        <path d="M6 37 C13 33, 18 39, 25 35 C32 31, 36 38, 43 34" />
      </g>
    );
  }
  if (art === "pine") {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M16 8 L22 18 H10 Z M16 16 L24 28 H8 Z M16 28 V36" />
        <path d="M32 6 L38 16 H26 Z M32 14 L40 28 H24 Z M32 28 V36" />
        <path d="M6 38 H42" />
      </g>
    );
  }
  if (art === "canyon") {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M4 38 L12 8 L18 22 L22 38" />
        <path d="M44 38 L36 6 L30 20 L26 38" />
        <path d="M18 34 C22 30, 26 36, 30 32" />
      </g>
    );
  }
  if (art === "peak") {
    return (
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M3 38 L14 14 L22 26 L30 8 L45 38" />
        <path d="M14 14 L18 22 M30 8 L34 18" />
        <path d="M8 38 H42" />
      </g>
    );
  }
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="24" cy="14" r="6" />
      <path d="M24 3 V6 M24 22 V25 M13 14 H16 M32 14 H35 M16 7 L18 9 M32 7 L30 9" />
      <path d="M10 38 V28 H16 V38 M20 38 V24 H27 V38 M31 38 V30 H38 V38" />
      <path d="M6 38 H42" />
    </g>
  );
}

export function PassportEmblem() {
  return (
    <svg className="leather-wallet__emboss" viewBox="0 0 88 48" aria-hidden="true">
      <path d="M4 38 L22 14 L34 28 L48 8 L68 38" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="74" cy="30" r="10" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M74 18 L77 28 L74 26 L71 28 Z" fill="currentColor" />
    </svg>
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
          <PassportEmblem />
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
