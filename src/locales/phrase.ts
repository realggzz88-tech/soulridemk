import { useLang } from "@/features/shell/lang";
import { ui } from "./interface";

type Lang = "mk" | "en";

function read(lang: Lang, path: string): string {
  const parts = path.split(".");
  let node: unknown = ui;
  for (const part of parts) {
    if (!node || typeof node !== "object" || !(part in (node as object))) return path;
    node = (node as Record<string, unknown>)[part];
  }
  if (!node || typeof node !== "object" || !(lang in (node as object))) return path;
  const value = (node as Record<string, unknown>)[lang];
  return typeof value === "string" ? value : path;
}

export function phrase(lang: Lang, path: string): string {
  return read(lang, path);
}

export function usePhrase() {
  const { lang } = useLang();
  return (path: string) => read(lang, path);
}
