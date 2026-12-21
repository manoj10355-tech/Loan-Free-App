interface SkeletonBlockProps {
  className?: string;
}

/**
 * Lightweight transform-only shimmer skeleton primitive for future async data states.
 * Never rendered when data is already available locally.
 */
export function SkeletonBlock({ className = 'h-5 w-full rounded-lg' }: SkeletonBlockProps) {
  return <div className={`lf-skeleton ${className}`} aria-hidden="true" />;
}
