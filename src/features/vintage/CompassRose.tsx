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
      <circle cx="32" cy="32" r="30" stroke="#C9A66B" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="18" stroke="#C9A66B" strokeWidth="1" />
      <path d="M32 4 L36 28 L32 32 L28 28 Z" fill="#C9A66B" />
      <path d="M32 60 L36 36 L32 32 L28 36 Z" fill="#8C6A3A" />
      <path d="M4 32 L28 28 L32 32 L28 36 Z" fill="#8C6A3A" />
      <path d="M60 32 L36 28 L32 32 L36 36 Z" fill="#C9A66B" />
      <circle cx="32" cy="32" r="3" fill="#C9A66B" />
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
