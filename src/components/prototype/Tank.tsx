/** Ribbed tank silhouette. Colour comes from the catalogue swatch; ribs are drawn as light vertical strokes. */
export default function Tank({ hex, size = 64, className = "" }: { hex: string; size?: number; className?: string }) {
  const light = hex.toUpperCase() === "#F2EFE8";
  return (
    <svg viewBox="0 0 64 72" width={size} height={size * 1.125} className={className} aria-hidden="true" focusable="false">
      <path
        d="M20 2c1 7 6 11 12 11s11-4 12-11l6 2c-1 9 1 15 5 19v45c0 2-1 3-3 3H12c-2 0-3-1-3-3V23c4-4 6-10 5-19l6-2z"
        fill={hex}
        stroke={light ? "#8B867B" : "rgba(255,255,255,0.18)"}
        strokeWidth="1.2"
      />
      <g stroke={light ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.09)"} strokeWidth="1">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={14 + i * 3.6} y1={i < 2 || i > 8 ? 26 : 16} x2={14 + i * 3.6} y2={69} />
        ))}
      </g>
    </svg>
  );
}
