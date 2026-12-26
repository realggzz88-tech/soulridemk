#!/usr/bin/env python3
"""Outline Manrope ExtraBold into wordmark and isolated S-mark SVGs.

The S mark is only for favicon and app icons. Header and footer keep live text.
"""
from __future__ import annotations

from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONT_LATIN = ROOT / "node_modules/@fontsource/manrope/files/manrope-latin-800-normal.woff2"
FONT_CAVEAT = ROOT / "node_modules/@fontsource/caveat/files/caveat-cyrillic-500-normal.woff2"
OUT = ROOT / "public/brand"

# Ember & Lake
TEXT = "#F8F5F1"
EMBER = "#F47434"
TEXT_LIGHT = "#1F1814"
EMBER_DEEP = "#BA3F12"
CHARCOAL = "#120F0D"

TRACKING_EM = -0.02


def load_font(path: Path = FONT_LATIN) -> TTFont:
    font = TTFont(path)
    font.flavor = None
    return font


def glyph_path(font: TTFont, name: str, transform: tuple[float, float, float, float, float, float]) -> str:
    glyph_set = font.getGlyphSet()
    pen = SVGPathPen(glyph_set)
    glyph_set[name].draw(TransformPen(pen, transform))
    return pen.getCommands()


def text_paths(font: TTFont, text: str, size: float, x: float, y: float, tracking_em: float) -> tuple[list[tuple[str, str]], float]:
    """Return (char, path) pairs and the advance width. y is the baseline."""
    upem = font["head"].unitsPerEm
    scale = size / upem
    cmap = font.getBestCmap()
    tracking = tracking_em * size
    cursor = x
    parts: list[tuple[str, str]] = []
    for index, char in enumerate(text):
        name = cmap[ord(char)]
        path = glyph_path(font, name, (scale, 0, 0, -scale, cursor, y))
        parts.append((char, path))
        advance = font["hmtx"][name][0] * scale
        cursor += advance
        if index < len(text) - 1:
            cursor += tracking
    return parts, cursor - x


def wordmark_svg(font: TTFont, soul: str, ride: str) -> str:
    size = 100
    pad = 0.72 * size  # cap-height clear space
    baseline = pad + 0.72 * size
    parts, width = text_paths(font, "SoulRide", size, pad, baseline, TRACKING_EM)
    height = baseline + pad * 0.45
    view_w = width + pad * 2
    soul_paths = []
    ride_paths = []
    seen_ride = False
    for char, path in parts:
        if char == "R":
            seen_ride = True
        (ride_paths if seen_ride else soul_paths).append(path)
    soul_d = " ".join(soul_paths)
    ride_d = " ".join(ride_paths)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view_w:.2f} {height:.2f}" role="img" aria-label="SoulRide">
  <path fill="{soul}" d="{soul_d}"/>
  <path fill="{ride}" d="{ride_d}"/>
</svg>
'''


def mark_s_svg(font: TTFont, letter_ratio: float, view: int = 512) -> str:
    size = view * letter_ratio / 0.72
    parts, width = text_paths(font, "S", size, 0, 0, 0)
    upem = font["head"].unitsPerEm
    glyph = font.getBestCmap()[ord("S")]
    glyf = font["glyf"][glyph]
    x_min, y_min, x_max, y_max = glyf.xMin, glyf.yMin, glyf.xMax, glyf.yMax
    scale = size / upem
    gw = (x_max - x_min) * scale
    gh = (y_max - y_min) * scale
    x = (view - gw) / 2 - x_min * scale
    y = (view + gh) / 2 - (glyf.yMax * scale) + y_max * scale
    # Baseline so the ink box is centred.
    baseline = (view + (y_max + y_min) * scale) / 2
    path = glyph_path(font, glyph, (scale, 0, 0, -scale, (view - gw) / 2 - x_min * scale, baseline))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view} {view}" role="img" aria-label="S">
  <rect width="{view}" height="{view}" fill="{CHARCOAL}"/>
  <path fill="{EMBER}" d="{path}"/>
</svg>
'''


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    font = load_font()
    (OUT / "wordmark.svg").write_text(wordmark_svg(font, TEXT, EMBER), encoding="utf-8")
    (OUT / "wordmark-light.svg").write_text(wordmark_svg(font, TEXT_LIGHT, EMBER_DEEP), encoding="utf-8")
    (OUT / "mark-s.svg").write_text(mark_s_svg(font, 0.62), encoding="utf-8")
    (OUT / "mark-s-maskable.svg").write_text(mark_s_svg(font, 0.50), encoding="utf-8")
    (ROOT / "public/favicon.svg").write_text(mark_s_svg(font, 0.62, 32), encoding="utf-8")
    caveat = load_font(FONT_CAVEAT)
    size = 44
    parts, width = text_paths(caveat, "Возење што се памети", size, 0, 52, 0)
    tag_d = " ".join(path for _, path in parts)
    (OUT / "og-tagline.svg").write_text(
        f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.2f} 80" role="img" aria-label="Возење што се памети">
  <path fill="{TEXT}" d="{tag_d}"/>
</svg>
''',
        encoding="utf-8",
    )
    print("wordmark and S-mark SVGs written")


if __name__ == "__main__":
    main()
