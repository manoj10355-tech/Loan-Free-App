import { AnimatedNumber } from './AnimatedNumber';

interface ProgressRingProps {
  /** Percentage of total principal repaid (0-100) */
  percent: number;
  /** Estimated loan-free date label shown centered inside the ring */
  loanFreeLabel: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * Calm, animated SVG circular progress ring inspired by modern FinTech dashboards.
 * Uses GPU-friendly stroke-dashoffset transition with zero continuous JS loops.
 */
export function ProgressRing({
  percent,
  loanFreeLabel,
  size = 176,
  strokeWidth = 14,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`You are ${clamped}% loan-free. Estimated loan-free date: ${loanFreeLabel}.`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 block"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--lf-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--lf-primary)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="lf-ring-arc"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 pointer-events-none">
        <span className="text-2xl font-bold leading-none text-[var(--lf-text)]">
          <AnimatedNumber value={clamped} format="integer" suffix="%" durationMs={580} />
        </span>
        <span className="text-xs font-medium text-[var(--lf-text-muted)] mt-1">
          loan-free
        </span>
        <span className="text-[11px] font-semibold text-[var(--lf-primary)] mt-1.5 leading-tight">
          {loanFreeLabel}
        </span>
      </div>
    </div>
  );
}
