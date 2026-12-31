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
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 24 L11 12 L16 20 L23 8 L31 19 L38 11 L45 22" strokeWidth="1.7" />
        <path d="M8 24 L14 16 L18 22" strokeWidth="1.1" />
        <path d="M26 20 L31 13 L35 19" strokeWidth="1.1" />
        <ellipse cx="24" cy="28" rx="16" ry="5" strokeWidth="1.5" />
        <path d="M10 28 C14 26, 17 30, 21 28 C25 26, 28 30, 32 28 C36 26, 38 29, 40 28" strokeWidth="1.2" />
        <path d="M6 34 C12 31, 16 37, 22 34 C28 31, 32 37, 38 34 C41 33, 43 35, 44 34" strokeWidth="1.4" />
        <path d="M8 39 C14 36, 18 41, 24 38 C30 35, 34 40, 41 37" strokeWidth="1.3" />
      </g>
    );
  }
  if (art === "pine") {
    return (
      <g fill="none" stroke="currentColor" strokeLinejoin="round">
        <path d="M12 7 L18 16 H6 Z M12 14 L20 25 H4 Z M12 25 V36" strokeWidth="1.6" />
        <path d="M25 4 L32 14 H18 Z M25 12 L34 24 H16 Z M25 24 V36" strokeWidth="1.6" />
        <path d="M37 9 L42 17 H32 Z M37 16 L44 27 H30 Z M37 27 V36" strokeWidth="1.5" />
        <path d="M9 18 H15 M22 16 H28 M34 19 H40" strokeWidth="1" />
        <path d="M3 37 H45" strokeWidth="1.5" />
        <path d="M6 40 H42" strokeWidth="1" />
      </g>
    );
  }
  if (art === "canyon") {
    return (
      <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        <path d="M3 39 L8 10 L14 22 L18 39" strokeWidth="1.7" />
        <path d="M45 39 L40 6 L34 20 L30 39" strokeWidth="1.7" />
        <path d="M8 16 L12 20 M7 24 L13 27 M36 14 L41 18 M35 24 L41 28" strokeWidth="1.1" />
        <path d="M16 34 C20 30, 22 37, 26 33 C29 30, 31 35, 33 33" strokeWidth="1.5" />
        <path d="M17 38 C21 35, 24 40, 28 37 C31 35, 32 38, 34 37" strokeWidth="1.2" />
      </g>
    );
  }
  if (art === "peak") {
    return (
      <g fill="none" stroke="currentColor" strokeLinejoin="round">
        <path d="M2 38 L12 16 L18 26 L24 18 L30 28 L36 12 L46 38" strokeWidth="1.7" />
        <path d="M12 16 L15 22 M36 12 L39 20" strokeWidth="1.2" />
        <path d="M10 22 L14 18 L17 23 M33 20 L36 15 L40 21" strokeWidth="1.1" />
        <path d="M6 38 H44" strokeWidth="1.4" />
        <path d="M14 32 L18 28 L22 33 M28 30 L32 26 L35 31" strokeWidth="1" />
      </g>
    );
  }
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="12" r="5.5" strokeWidth="1.6" />
      <path d="M24 2 V5 M24 19 V22 M13 12 H16 M32 12 H35 M16 5 L18 7 M32 5 L30 7 M16 19 L18 17 M32 19 L30 17" strokeWidth="1.2" />
      <path d="M9 38 V26 H16 V38 M20 38 V20 H28 V38 M32 38 V28 H40 V38" strokeWidth="1.6" />
      <path d="M9 26 L12.5 22 L16 26 M20 20 L24 15 L28 20 M32 28 L36 24 L40 28" strokeWidth="1.3" />
      <path d="M5 38 H43" strokeWidth="1.4" />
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
          {preview ? (
            <p className="passport-title">{t("passport.cover")}</p>
          ) : (
            <h1 className="passport-title">{t("passport.cover")}</h1>
          )}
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
