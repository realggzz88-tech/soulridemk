export function CompassRose({ size = 56, className = "" }: { size?: number; className?: string }) {
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = (index * Math.PI) / 8 - Math.PI / 2;
    const outer = index % 2 === 0 ? 28 : 18;
    const inner = 6;
    const x1 = 32 + Math.cos(angle) * outer;
    const y1 = 32 + Math.sin(angle) * outer;
    const x2 = 32 + Math.cos(angle + 0.18) * inner;
    const y2 = 32 + Math.sin(angle + 0.18) * inner;
    const x3 = 32 + Math.cos(angle - 0.18) * inner;
    const y3 = 32 + Math.sin(angle - 0.18) * inner;
    return `${x1},${y1} ${x2},${y2} ${x3},${y3}`;
  });
  return (
    <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="30" stroke="#3B2A1C" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="24" stroke="#6B4A2A" strokeWidth="0.6" />
      {points.map((point, index) => (
        <polygon key={point} points={point} fill={index % 2 === 0 ? "#5A2418" : "#8C6A3A"} />
      ))}
      <path d="M32 2 L36 12 L32 9 L28 12 Z" fill="#8E1E16" />
      <path d="M29 12 C29 8, 32 6, 32 10 C32 6, 35 8, 35 12" fill="none" stroke="#8E1E16" strokeWidth="1" />
      <circle cx="32" cy="32" r="3" fill="#3B2A1C" />
    </svg>
  );
}

export function CompassDivider() {
  return (
    <div className="compass-divider" aria-hidden="true">
      <CompassRose size={16} />
    </div>
  );
}
