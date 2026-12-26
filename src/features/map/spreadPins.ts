/** Keep 48 px tap targets from covering each other on a small map. */
export function spreadPins<T extends { x: number; y: number }>(
  pins: T[],
  width: number,
  height: number,
  minDistance = 0,
): T[] {
  const next = pins.map((pin) => ({ ...pin }));
  for (let pass = 0; pass < 8; pass += 1) {
    for (let i = 0; i < next.length; i += 1) {
      for (let j = i + 1; j < next.length; j += 1) {
        const dx = next[j].x - next[i].x;
        const dy = next[j].y - next[i].y;
        const dist = Math.hypot(dx, dy) || 0.01;
        if (dist >= minDistance) continue;
        const push = (minDistance - dist) / 2;
        const ox = (dx / dist) * push;
        const oy = (dy / dist) * push;
        next[i].x = Math.min(width - 8, Math.max(8, next[i].x - ox));
        next[i].y = Math.min(height - 8, Math.max(8, next[i].y - oy));
        next[j].x = Math.min(width - 8, Math.max(8, next[j].x + ox));
        next[j].y = Math.min(height - 8, Math.max(8, next[j].y + oy));
      }
    }
  }
  return next;
}
