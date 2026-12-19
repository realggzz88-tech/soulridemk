import { useLang } from "@/features/shell/lang";
import { usePhrase } from "@/locales/phrase";
import { CompassRose } from "./CompassRose";
import { Stamp } from "./Stamp";

const SHOWCASE = [
  { id: "ohrid", mk: "ОХРИД", en: "OHRID", tone: "ember" as const, rot: -4 },
  { id: "mavrovo", mk: "МАВРОВО", en: "MAVROVO", tone: "teal" as const, rot: 3 },
  { id: "matka", mk: "МАТКА", en: "MATKA", tone: "ember" as const, rot: -2 },
  { id: "pelister", mk: "ПЕЛИСТЕР", en: "PELISTER", tone: "teal" as const, rot: 4 },
  { id: "kokino", mk: "КОКИНО", en: "KOKINO", tone: "ember" as const, rot: -3 },
];

export function PassportBook() {
  const { lang } = useLang();
  const t = usePhrase();
  return (
    <div className="passport-book leather grain">
      <p className="passport-title">{t("passport.cover")}</p>
      <p className="vintage-note mt-2" style={{ color: "hsl(var(--parchment-text))" }}>
        {t("passport.subtitle")}
      </p>
      <div className="my-4 flex justify-center opacity-40">
        <CompassRose size={56} />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {SHOWCASE.map((stamp) => (
          <Stamp key={stamp.id} tone={stamp.tone} rotate={stamp.rot} hidden>
            {lang === "mk" ? stamp.mk : stamp.en}
          </Stamp>
        ))}
      </div>
    </div>
  );
}
