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
    return <path d="M8 22 C14 16, 18 26, 24 20 C30 14, 34 24, 40 18" fill="none" stroke="currentColor" strokeWidth="1.6" />;
  }
  if (art === "pine") {
    return <path d="M24 8 L32 22 H16 Z M24 16 L34 30 H14 Z M24 30 V36" fill="none" stroke="currentColor" strokeWidth="1.6" />;
  }
  if (art === "canyon") {
    return <path d="M10 30 L18 12 L24 24 L30 10 L38 30" fill="none" stroke="currentColor" strokeWidth="1.6" />;
  }
  if (art === "peak") {
    return <path d="M8 32 L20 12 L26 22 L32 10 L40 32" fill="none" stroke="currentColor" strokeWidth="1.6" />;
  }
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="24" cy="16" r="6" />
      <path d="M24 6 V3 M24 29 V26 M14 16 H11 M37 16 H34 M17 9 L15 7 M31 23 L33 25" />
      <path d="M12 32 H36" />
    </g>
  );
}

export function PassportBook({ preview = false }: { preview?: boolean }) {
  const { lang } = useLang();
  const t = usePhrase();
  return (
    <div className="leather-wallet">
      {preview ? <p className="leather-wallet__preview">{t("passport.preview")}</p> : null}
      <div className="leather-wallet__cover">
        <svg className="leather-wallet__emboss" viewBox="0 0 64 40" aria-hidden="true">
          <path d="M6 32 L22 10 L32 24 L42 8 L58 32" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <p className="passport-title">{t("passport.cover")}</p>
        <p className="vintage-note">{t("passport.subtitle")}</p>
      </div>
      <div className="leather-wallet__page">
        {STAMPS.map((stamp) => (
          <div
            key={stamp.id}
            className={`ink-stamp ink-stamp--${stamp.shape} ink-stamp--${stamp.tone}`}
            style={{ transform: `rotate(${stamp.rot}deg)` }}
          >
            <svg viewBox="0 0 48 40" aria-hidden="true">
              <StampArt art={stamp.art} />
            </svg>
            <span>{lang === "mk" ? stamp.mk : stamp.en}</span>
            <small>{t("passport.unstamped")}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
