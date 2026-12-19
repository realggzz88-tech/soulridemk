import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

function read(rel: string) {
  return readFileSync(path.join(root, rel), "utf8");
}

describe("phase A hero and logo files", () => {
  it("keeps the hero beam in CSS and the boot copy in Macedonian", () => {
    const hero = read("src/components/HeroSection.tsx");
    const css = read("src/styles/hero.css");
    const html = read("index.html");
    expect(hero).not.toMatch(/canvas|WebGL|requestAnimationFrame|three|pixi/i);
    expect(css).toContain("conic-gradient");
    expect(css).toContain("radial-gradient");
    expect(css).toContain("mask-image");
    expect(css).not.toMatch(/filter:/);
    expect(html).toContain("Возење што");
    expect(html).toContain("се памети");
    expect(html).toContain('href="%BASE_URL%routes"');
    expect(html).toContain('alt=""');
    expect(html).not.toContain("filter:");
    expect(html).not.toContain("120vh");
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
