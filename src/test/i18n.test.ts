import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { catalogKeys } from "@/features/routes/copy";
import { leaves, ui } from "@/locales/interface";

const root = path.resolve(__dirname, "../..");

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === "ui" ? [] : filesIn(full);
    return full.endsWith(".tsx") ? [full] : [];
  });
}

const allowed = /^(SoulRide|Soul|Ride|Instagram|Facebook|YouTube|WhatsApp|OsmAnd|OpenStreetMap|Leaflet|GPS|OSRM|Google|Maps|Wikimedia|Commons|HEIC|JPG|PNG|WebP|Cloudflare|Turnstile|MK|EN|404|Promise|CC0|CC|BY|SA|VITE_SUPABASE_URL|VITE_SUPABASE_PUBLISHABLE_KEY)$/;

function visibleLiterals(source: string): string[] {
  const withoutComments = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");
  const found: string[] = [];
  const text = />([^<>{}=;]{2,})</g;
  const attrs = /(?:placeholder|aria-label|title|alt)=["']([^"']+)["']/g;
  for (const match of withoutComments.matchAll(text)) found.push(match[1].trim());
  for (const match of withoutComments.matchAll(attrs)) found.push(match[1].trim());
  return found.filter((value) => value.length > 0);
}

function uncovered(value: string): boolean {
  if (value.includes("$") || value.includes("useRef") || value.includes("useState")) return false;
  const words = value.split(/[^A-Za-zА-Яа-яЃ-џ0-9_]+/).filter(Boolean);
  if (words.length === 0) return false;
  return words.some((word) => !allowed.test(word) && !/^\d+$/.test(word));
}

describe("interface translations", () => {
  it("gives every interface string a Macedonian and an English value", () => {
    const rows = leaves();
    expect(rows.length).toBeGreaterThan(40);
    for (const [key, value] of rows) {
      if (key === "hero.alt") {
        expect(value.mk, key).toBe("");
        expect(value.en, key).toBe("");
        continue;
      }
      expect(value.mk.trim(), key).not.toBe("");
      expect(value.en.trim(), key).not.toBe("");
    }
  });

  it("keeps the route catalogs in both languages", () => {
    expect(catalogKeys("mk")).toEqual(catalogKeys("en"));
  });

  it("ships both languages on the offline page and the manifests", () => {
    const offline = readFileSync(path.join(root, "public/offline.html"), "utf8");
    const mkManifest = readFileSync(path.join(root, "public/manifest.webmanifest"), "utf8");
    const enManifest = readFileSync(path.join(root, "public/manifest-en.webmanifest"), "utf8");
    expect(offline).toContain(ui.offline.title.mk);
    expect(offline).toContain(ui.offline.title.en);
    expect(offline).toContain(ui.offline.body.mk);
    expect(offline).toContain(ui.offline.body.en);
    expect(mkManifest).toContain(ui.manifest.description.mk);
    expect(enManifest).toContain(ui.manifest.description.en);
  });

  it("fails when a visible interface string is not translated", () => {
    const leftovers: string[] = [];
    for (const file of [
      ...filesIn(path.join(root, "src/pages")),
      ...filesIn(path.join(root, "src/components")),
      ...filesIn(path.join(root, "src/features")),
    ]) {
      if (file.includes(".test.")) continue;
      for (const value of visibleLiterals(readFileSync(file, "utf8"))) {
        if (uncovered(value)) leftovers.push(`${path.relative(root, file)}: ${value}`);
      }
    }
    expect(leftovers).toEqual([]);
  });

  it("fails when an aria-label or photo alt is stuck in one language", () => {
    const leftovers: string[] = [];
    for (const file of [
      ...filesIn(path.join(root, "src/pages")),
      ...filesIn(path.join(root, "src/components")),
      ...filesIn(path.join(root, "src/features")),
    ]) {
      if (file.includes(".test.")) continue;
      const source = readFileSync(file, "utf8");
      const relative = path.relative(root, file);
      if (/Go to (image|slide|photo) /.test(source)) leftovers.push(`${relative}: English carousel label`);
      if (relative !== "src/components/SmartImage.tsx" && relative !== "src/pages/CreditsPage.tsx" && /\.alt\.mk\b/.test(source)) {
        leftovers.push(`${relative}: alt.mk ignores the selected language`);
      }
      for (const match of source.matchAll(/aria-label="([^"]+)"/g)) {
        if (uncovered(match[1])) leftovers.push(`${relative}: ${match[1]}`);
      }
      for (const match of source.matchAll(/aria-label=\{([^}\n]*)\}/g)) {
        const expr = match[1].replace(/t\("[^"]*"\)/g, "");
        for (const quoted of expr.matchAll(/"([A-Za-z][^"]*)"/g)) {
          if (uncovered(quoted[1])) leftovers.push(`${relative}: ${quoted[1]}`);
        }
      }
    }
    expect(leftovers).toEqual([]);
  });
});
