export type LabelSide = "left" | "right" | "above" | "below";

export interface LabelPlacement {
  side: LabelSide;
  shift: number;
  hidden: boolean;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function labelBox(
  pin: { x: number; y: number },
  side: LabelSide,
  shift: number,
  width: number,
  height: number,
): Box {
  if (side === "right") return { x: pin.x + 16, y: pin.y - height / 2 + shift, w: width, h: height };
  if (side === "left") return { x: pin.x - 16 - width, y: pin.y - height / 2 + shift, w: width, h: height };
  if (side === "above") return { x: pin.x - width / 2, y: pin.y - 18 - height + shift, w: width, h: height };
  return { x: pin.x - width / 2, y: pin.y + 16 + shift, w: width, h: height };
}

/** Place each pin label beside its X without covering another label or mark. */
export function placeLabels(
  pins: Array<{ x: number; y: number; label: string }>,
  mapWidth: number,
  mapHeight: number,
): LabelPlacement[] {
  const placed: Box[] = pins.map((pin) => ({ x: pin.x - 14, y: pin.y - 14, w: 28, h: 28 }));
  // Keep labels off the credit plate and the compass rose.
  placed.push({ x: mapWidth * 0.58, y: 8, w: mapWidth * 0.4, h: 42 });
  placed.push({ x: mapWidth * 0.78, y: mapHeight * 0.74, w: mapWidth * 0.22, h: mapHeight * 0.24 });
  const sides: LabelSide[] = ["right", "left", "above", "below"];
  const shifts = [0, -22, 22, -40, 40];

  return pins.map((pin) => {
    const width = Math.min(132, Math.max(72, pin.label.length * 7.2));
    const height = pin.label.length > 16 ? 36 : 22;
    let best: LabelPlacement = { side: pin.x > mapWidth * 0.55 ? "left" : "right", shift: 0, hidden: false };
    let bestScore = Number.POSITIVE_INFINITY;

    for (const side of sides) {
      for (const shift of shifts) {
        const box = labelBox(pin, side, shift, width, height);
        const outside =
          box.x < 18 || box.y < 18 || box.x + box.w > mapWidth - 18 || box.y + box.h > mapHeight - 28;
        const hits = placed.filter((other) => overlaps(box, other)).length;
        const score = hits * 40 + (outside ? 80 : 0) + Math.abs(shift) * 0.05;
        if (score < bestScore) {
          bestScore = score;
          best = { side, shift, hidden: hits > 0 || outside };
        }
      }
    }

    if (!best.hidden) placed.push(labelBox(pin, best.side, best.shift, width, height));
    return best;
  });
}
