import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

function read(rel: string) {
  return readFileSync(path.join(root, rel), "utf8");
}

describe("phase A hero and logo files", () => {
  it("keeps the vintage banner boot copy in Macedonian and skips the night hero photo", () => {
    const banner = read("src/features/home/VintageBanner.tsx");
    const html = read("index.html");
    expect(banner).not.toMatch(/canvas|WebGL|requestAnimationFrame|three|pixi|leaflet/i);
    expect(html).toContain("Возење што се памети");
    expect(html).toContain('href="%BASE_URL%routes"');
    expect(html).not.toContain("boot-hero");
    expect(html).not.toContain("hero/bg-800.webp");
    expect(html).not.toContain("УВНЛИЯ");
    expect(html).toContain('id="boot-signup" hidden');
    expect(html).toContain('src="%BASE_URL%boot-chunks.js"');
    expect(html).not.toMatch(/<script(?![^>]*\ssrc=)[^>]*>/);
  });

  it("uses a wordmark and an isolated S mark, with no motorcycle file", () => {
    expect(read("public/brand/wordmark.svg")).toContain("<path");
    expect(read("public/brand/wordmark.svg")).not.toContain("<text");
    expect(read("public/brand/mark-s.svg")).toContain("#F47434");
    expect(read("public/favicon.svg")).toContain("#120F0D");
    expect(() => read("public/brand/logo-mark.svg")).toThrow();
    expect(() => read("src/components/BikerLogo.tsx")).toThrow();
    expect(read("public/manifest.webmanifest")).toContain("#120F0D");
    expect(read("public/manifest.webmanifest")).toContain("icon-512-maskable.png");
  });
});
