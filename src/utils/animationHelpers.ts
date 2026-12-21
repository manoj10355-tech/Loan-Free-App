export type SlideDirection = 'left' | 'right' | 'none';

/** Smooth deceleration curve inspired by calm modern FinTech transitions. */
export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/** Interpolates cleanly between two numeric values at normalized progress [0, 1]. */
export function interpolateNumber(
  from: number,
  to: number,
  progress: number,
  decimals = 0
): number {
  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    return Number.isFinite(to) ? to : 0;
  }
  const eased = easeOutCubic(progress);
  const raw = from + (to - from) * eased;
  if (decimals <= 0) {
    return Math.round(raw);
  }
  const factor = Math.pow(10, decimals);
  return Math.round(raw * factor) / factor;
}

/** Determines natural slide direction when switching ordered navigation tabs. */
export function getSlideDirection(fromIndex: number, toIndex: number): SlideDirection {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return 'none';
  return toIndex > fromIndex ? 'right' : 'left';
}

export const MILESTONE_THRESHOLDS = [25, 50, 75, 100] as const;
export type MilestoneThreshold = (typeof MILESTONE_THRESHOLDS)[number];

/** Returns the highest milestone newly crossed when progress advances from prevPct to nextPct. */
export function getNewlyReachedMilestone(
  prevPct: number,
  nextPct: number
): MilestoneThreshold | null {
  if (!Number.isFinite(prevPct) || !Number.isFinite(nextPct) || nextPct <= prevPct) {
    return null;
  }
  let crossed: MilestoneThreshold | null = null;
  for (const threshold of MILESTONE_THRESHOLDS) {
    if (prevPct < threshold && nextPct >= threshold) {
      crossed = threshold;
    }
  }
  return crossed;
}

export function getMilestoneFeedback(threshold: MilestoneThreshold): string {
  switch (threshold) {
    case 25:
      return 'Quarter way there! 25% of your 13th EMI fund is saved.';
    case 50:
      return 'Halfway milestone! 50% of your 13th EMI target is funded.';
    case 75:
      return 'Almost ready! 75% of your 13th EMI fund is set aside.';
    case 100:
      return '100% funded! Your full 13th EMI target is ready.';
  }
}
