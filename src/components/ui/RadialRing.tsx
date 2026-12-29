interface RadialRingProps {
  pct: number;
  subLabel: string;
  size?: number;
  strokeColor?: string;
}

export function RadialRing({
  pct,
  subLabel,
  size = 144,
  strokeColor = '#10B981',
}: RadialRingProps) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = circumference - (clamped / 100) * circumference;

  const pctFontSize = Math.round(size * 0.27);
  const subFontSize = Math.max(8, Math.round(size * 0.085));

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#2B2624" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 280ms cubic-bezier(0.2, 0.9, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span
          className="font-display leading-none text-on-surface tabular-nums"
          style={{ fontSize: `${pctFontSize}px` }}
        >
          {clamped}%
        </span>
        <span
          className="font-mono text-habit uppercase tabular-nums leading-none mt-0.5"
          style={{ fontSize: `${subFontSize}px` }}
        >
          {subLabel}
        </span>
      </div>
    </div>
  );
}
