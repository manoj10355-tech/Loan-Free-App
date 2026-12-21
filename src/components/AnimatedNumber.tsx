import { useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/loanMath';
import { formatINRPrecise } from '../utils/thirteenthEmiMath';
import { interpolateNumber } from '../utils/animationHelpers';

interface AnimatedNumberProps {
  value: number;
  format?: 'inr' | 'inr-precise' | 'percent' | 'integer' | 'months' | 'days';
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  'data-testid'?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function formatDisplay(
  value: number,
  format: NonNullable<AnimatedNumberProps['format']>,
  prefix: string,
  suffix: string
): string {
  switch (format) {
    case 'inr':
      return `${prefix}${formatINR(value)}${suffix}`;
    case 'inr-precise':
      return `${prefix}${formatINRPrecise(value)}${suffix}`;
    case 'percent':
      return `${prefix}${value.toFixed(1)}%${suffix}`;
    case 'months':
      return `${prefix}${Math.round(value)} mo${suffix}`;
    case 'days':
      return `${prefix}${Math.round(value)} days${suffix}`;
    case 'integer':
    default:
      return `${prefix}${new Intl.NumberFormat('en-IN').format(Math.round(value))}${suffix}`;
  }
}

/**
 * Lightweight 60fps number counter with Indian currency grouping.
 * Counts smoothly on mount and whenever `value` changes, snapping immediately
 * when the user enables prefers-reduced-motion.
 */
export function AnimatedNumber({
  value,
  format = 'inr',
  durationMs = 520,
  prefix = '',
  suffix = '',
  className = '',
  'data-testid': testId,
}: AnimatedNumberProps) {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const decimals = format === 'inr-precise' || format === 'percent' ? 1 : 0;
  const [display, setDisplay] = useState<number>(() =>
    prefersReducedMotion() ? safeTarget : safeTarget
  );
  const currentRef = useRef<number>(safeTarget);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const startVal = !hasMountedRef.current
      ? Math.round(safeTarget * 0.82)
      : currentRef.current;
    hasMountedRef.current = true;

    if (prefersReducedMotion() || Math.abs(safeTarget - startVal) < 0.01) {
      currentRef.current = safeTarget;
      setDisplay(safeTarget);
      return;
    }

    // Subtle quick count-in on initial load so figures feel alive without delaying reading
    const actualDuration = startVal === 0 ? Math.min(durationMs, 420) : durationMs;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / actualDuration);
      const next = interpolateNumber(startVal, safeTarget, progress, decimals);
      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = safeTarget;
        setDisplay(safeTarget);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [safeTarget, durationMs, decimals]);

  return (
    <span className={`tabular-nums ${className}`} data-testid={testId}>
      {formatDisplay(display, format, prefix, suffix)}
    </span>
  );
}
