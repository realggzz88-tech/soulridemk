export function CompassRose({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
    >
      <circle cx="32" cy="32" r="30" stroke="#3B2A1C" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="26" stroke="#6B4A2A" strokeWidth="0.6" />
      <circle cx="32" cy="32" r="16" stroke="#3B2A1C" strokeWidth="0.8" />
      <path d="M32 3 L35 14 L32 12 L29 14 Z" fill="#8E1E16" />
      <path d="M32 8 L36.5 28 L32 32 L27.5 28 Z" fill="#8E1E16" />
      <path d="M32 56 L36.5 36 L32 32 L27.5 36 Z" fill="#3B2A1C" />
      <path d="M8 32 L28 27.5 L32 32 L28 36.5 Z" fill="#5A4030" />
      <path d="M56 32 L36 27.5 L32 32 L36 36.5 Z" fill="#5A4030" />
      <path d="M32 18 L34 28 L32 26 L30 28 Z" fill="#C4A574" />
      <circle cx="32" cy="32" r="2.4" fill="#3B2A1C" />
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
