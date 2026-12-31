export type LabelSide = "left" | "right" | "above" | "below";

export interface LabelPlacement {
  side: LabelSide;
  shift: number;
  hidden: boolean;
  dx: number;
  dy: number;
}

export interface LabelPin {
  x: number;
  y: number;
  label: string;
  width: number;
  height: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const GAP = 10;
const PIN = 16;

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w + GAP && a.x + a.w + GAP > b.x && a.y < b.y + b.h + GAP && a.y + a.h + GAP > b.y;
}

function inside(box: Box, mapWidth: number, mapHeight: number): boolean {
  return box.x >= GAP && box.y >= GAP && box.x + box.w <= mapWidth - GAP && box.y + box.h <= mapHeight - GAP;
}

function candidate(pin: LabelPin, side: LabelSide, shift: number): Box {
  if (side === "right") return { x: pin.x + PIN, y: pin.y - pin.height / 2 + shift, w: pin.width, h: pin.height };
  if (side === "left") return { x: pin.x - PIN - pin.width, y: pin.y - pin.height / 2 + shift, w: pin.width, h: pin.height };
  if (side === "above") return { x: pin.x - pin.width / 2 + shift, y: pin.y - PIN - pin.height, w: pin.width, h: pin.height };
  return { x: pin.x - pin.width / 2 + shift, y: pin.y + PIN, w: pin.width, h: pin.height };
}

function pinBox(pin: { x: number; y: number }): Box {
  return { x: pin.x - 14, y: pin.y - 14, w: 28, h: 28 };
}

/** Place each pin label beside its X, fully inside the map, with 8 px between boxes. */
export function placeLabels(
  pins: LabelPin[],
  mapWidth: number,
  mapHeight: number,
  obstacles: Box[] = [],
): LabelPlacement[] {
  const sides: LabelSide[] = ["right", "left", "above", "below"];
  const shifts = [0, -12, 12, -24, 24, -36, 36, -52, 52];
  const orders = [
    pins.map((_, index) => index).sort((a, b) => pins[b].y - pins[a].y || pins[a].x - pins[b].x),
    pins.map((_, index) => index).sort((a, b) => pins[a].y - pins[b].y || pins[a].x - pins[b].x),
    pins.map((_, index) => index).sort((a, b) => pins[b].width - pins[a].width),
    pins.map((_, index) => index),
    pins.map((_, index) => index).reverse(),
  ];

  const attempt = (order: number[]) => {
    const placed: Box[] = [...pins.map(pinBox), ...obstacles];
    const result: LabelPlacement[] = pins.map((pin) => ({
      side: "right",
      shift: 0,
      hidden: true,
      dx: PIN,
      dy: -pin.height / 2,
    }));
    for (const index of order) {
      const pin = pins[index];
      let best: { side: LabelSide; shift: number; box: Box; score: number } | null = null;
      for (const side of sides) {
        for (const shift of shifts) {
          const box = candidate(pin, side, shift);
          if (!inside(box, mapWidth, mapHeight)) continue;
          if (placed.some((other) => overlaps(box, other))) continue;
          const score = Math.abs(shift) + (side === "below" || side === "above" ? 2 : 0);
          if (!best || score < best.score) best = { side, shift, box, score };
        }
      }
      if (!best) continue;
      placed.push(best.box);
      result[index] = {
        side: best.side,
        shift: best.shift,
        hidden: false,
        dx: best.box.x - pin.x,
        dy: best.box.y - pin.y,
      };
    }
    return result;
  };

  return orders
    .map(attempt)
    .sort((a, b) => a.filter((item) => item.hidden).length - b.filter((item) => item.hidden).length)[0];
}

function boxIn(canvas: DOMRect, rect: DOMRect): Box {
  return { x: rect.left - canvas.left, y: rect.top - canvas.top, w: rect.width, h: rect.height };
}

/** Measure the rendered map and return a placement for each treasure pin. */
export function measureMapLabels(canvas: HTMLElement): LabelPlacement[] {
  const canvasBox = canvas.getBoundingClientRect();
  const pins = [...canvas.querySelectorAll<HTMLElement>(".treasure-x")];
  const measured = pins.map((pin) => {
    const markBox = pin.getBoundingClientRect();
    const label = pin.querySelector<HTMLElement>(".pushpin__label");
    const width = label ? Math.ceil(Math.max(label.scrollWidth, label.getBoundingClientRect().width)) : Math.max(72, (pin.getAttribute("aria-label") ?? "").length * 8);
    const height = label ? Math.ceil(label.scrollHeight) : 28;
    return {
      x: markBox.left - canvasBox.left + markBox.width / 2,
      y: markBox.top - canvasBox.top + markBox.height / 2,
      label: pin.getAttribute("aria-label") ?? "",
      width: Math.max(width, 48) + 2,
      height: Math.max(height, 22) + 2,
    };
  });
  const obstacles = [...canvas.querySelectorAll<SVGElement | HTMLElement>(".map-compass, .physical-map__credit, svg.map-art text")]
    .map((node) => boxIn(canvasBox, node.getBoundingClientRect()))
    .filter((box) => box.w > 1 && box.h > 1);
  return placeLabels(measured, canvasBox.width, canvasBox.height, obstacles);
}

export function applyMapLabels(canvas: HTMLElement, placements: LabelPlacement[]) {
  const pins = [...canvas.querySelectorAll<HTMLElement>(".treasure-x")];
  pins.forEach((pin, index) => {
    const placement = placements[index];
    if (!placement) return;
    pin.classList.remove("treasure-x--left", "treasure-x--right", "treasure-x--above", "treasure-x--below");
    pin.classList.add(`treasure-x--${placement.side}`);
    let label = pin.querySelector<HTMLElement>(".pushpin__label");
    if (placement.hidden) {
      if (label) label.hidden = true;
      return;
    }
    if (label) label.hidden = false;
    if (!label) {
      label = document.createElement("span");
      label.className = "pushpin__label";
      pin.appendChild(label);
    }
    label.textContent = pin.getAttribute("aria-label") ?? label.textContent;
    label.style.left = `${placement.dx + 14}px`;
    label.style.top = `${placement.dy + 14}px`;
    label.style.right = "auto";
    label.style.bottom = "auto";
    label.style.transform = "none";
  });
  loosenLabels(canvas);
}

function loosenLabels(canvas: HTMLElement) {
  const canvasBox = canvas.getBoundingClientRect();
  const labels = [...canvas.querySelectorAll<HTMLElement>(".pushpin__label")].filter((label) => !label.hidden);
  const blockers = [...canvas.querySelectorAll<HTMLElement>(".treasure-x__mark, .map-compass, .physical-map__credit")];
  const rectOf = (el: Element) => el.getBoundingClientRect();
  const gapBetween = (a: DOMRect, b: DOMRect) => {
    const overlap = !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    if (overlap) return -1;
    const dx = Math.max(0, Math.max(a.left - b.right, b.left - a.right));
    const dy = Math.max(0, Math.max(a.top - b.bottom, b.top - a.bottom));
    if (dx === 0) return dy;
    if (dy === 0) return dx;
    return Math.hypot(dx, dy);
  };
  const clear = (label: HTMLElement) => {
    const box = rectOf(label);
    if (box.left < canvasBox.left + 6 || box.top < canvasBox.top + 6 || box.right > canvasBox.right - 6 || box.bottom > canvasBox.bottom - 6) return false;
    return labels.every((other) => other === label || gapBetween(box, rectOf(other)) >= 8)
      && blockers.every((other) => gapBetween(box, rectOf(other)) >= 4);
  };
  for (let pass = 0; pass < 4; pass += 1) {
    for (let i = 0; i < labels.length; i += 1) {
      for (let j = i + 1; j < labels.length; j += 1) {
        if (gapBetween(rectOf(labels[i]), rectOf(labels[j])) >= 8) continue;
        const target = labels[j];
        const startLeft = Number.parseFloat(target.style.left || "0");
        const startTop = Number.parseFloat(target.style.top || "0");
        let fixed = false;
        for (const [dx, dy] of [[0, 8], [0, -8], [8, 0], [-8, 0], [0, 14], [0, -14], [14, 0], [-14, 0]]) {
          target.style.left = `${startLeft + dx}px`;
          target.style.top = `${startTop + dy}px`;
          if (clear(target) && clear(labels[i])) {
            fixed = true;
            break;
          }
        }
        if (!fixed) {
          target.style.left = `${startLeft}px`;
          target.style.top = `${startTop}px`;
        }
      }
    }
  }
}
