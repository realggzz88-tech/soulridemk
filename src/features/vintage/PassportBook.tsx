import { useLang } from "@/features/shell/lang";
import { usePhrase } from "@/locales/phrase";

const STAMPS = [
  { id: "ohrid", mk: "ОХРИД", en: "OHRID", shape: "circle", tone: "ember", rot: -7, art: "waves" },
  { id: "mavrovo", mk: "МАВРОВО", en: "MAVROVO", shape: "hex", tone: "teal", rot: 5, art: "pine" },
  { id: "matka", mk: "МАТКА", en: "MATKA", shape: "shield", tone: "ember", rot: -3, art: "canyon" },
  { id: "pelister", mk: "ПЕЛИСТЕР", en: "PELISTER", shape: "square", tone: "teal", rot: 6, art: "peak" },
  { id: "kokino", mk: "КОКИНО", en: "KOKINO", shape: "circle", tone: "ember", rot: -5, art: "sun" },
] as const;

function StampArt({ art }: { art: (typeof STAMPS)[number]["art"] }) {
  if (art === "waves") {
    return <path d="M6 24 C12 16, 18 30, 24 22 C30 14, 36 28, 42 20 M8 32 C14 26, 20 36, 26 30 C32 24, 38 34, 42 28" fill="none" stroke="currentColor" strokeWidth="2" />;
  }
  if (art === "pine") {
    return <path d="M24 6 L34 20 H14 Z M24 16 L36 32 H12 Z M24 32 V40" fill="none" stroke="currentColor" strokeWidth="2" />;
  }
  if (art === "canyon") {
    return <path d="M8 36 L16 10 L24 26 L32 8 L40 36" fill="none" stroke="currentColor" strokeWidth="2" />;
  }
  if (art === "peak") {
    return <path d="M6 36 L18 12 L26 24 L34 8 L44 36" fill="none" stroke="currentColor" strokeWidth="2" />;
  }
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="24" cy="16" r="7" />
      <path d="M24 4 V1 M24 31 V28 M12 16 H8 M40 16 H36" />
      <path d="M10 38 H18 L22 34 H30 L34 38 H40" />
    </g>
  );
}

export function PassportBook({ preview = false }: { preview?: boolean }) {
  const { lang } = useLang();
  const t = usePhrase();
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
          <p className="leather-wallet__owner">{t("passport.owner")}</p>
        </div>
        <div className="leather-wallet__page">
          {STAMPS.map((stamp) => (
            <div
              key={stamp.id}
              className={`ink-stamp ink-stamp--${stamp.shape} ink-stamp--${stamp.tone}`}
              style={{ transform: `rotate(${stamp.rot}deg)` }}
            >
              <svg viewBox="0 0 48 44" aria-hidden="true">
                <StampArt art={stamp.art} />
              </svg>
              <span>{lang === "mk" ? stamp.mk : stamp.en}</span>
              <small>{t("passport.unstamped")}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
