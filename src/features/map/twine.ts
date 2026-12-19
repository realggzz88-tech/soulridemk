export function sagPath(points: Array<{ x: number; y: number }>, sag = 8): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const next = points[i];
    const cx = (prev.x + next.x) / 2;
    const cy = (prev.y + next.y) / 2 + sag;
    d += ` Q ${cx} ${cy} ${next.x} ${next.y}`;
  }
  return d;
}
