import { useEffect } from 'react';

interface CelebrationBurstProps {
  /** Incrementing trigger key to replay the burst cleanly */
  triggerKey: number;
  onComplete?: () => void;
}

const PARTICLES = [
  { tx: '-58px', ty: '-52px', rot: '-28deg', color: '#0F6E5C', delay: '0ms' },
  { tx: '-36px', ty: '-68px', rot: '22deg', color: '#7EF0C5', delay: '20ms' },
  { tx: '-12px', ty: '-74px', rot: '-18deg', color: '#3ECFA8', delay: '10ms' },
  { tx: '14px', ty: '-72px', rot: '30deg', color: '#F59E0B', delay: '30ms' },
  { tx: '40px', ty: '-64px', rot: '-24deg', color: '#7EF0C5', delay: '0ms' },
  { tx: '60px', ty: '-48px', rot: '40deg', color: '#0F6E5C', delay: '25ms' },
  { tx: '-68px', ty: '-18px', rot: '-35deg', color: '#3ECFA8', delay: '15ms' },
  { tx: '68px', ty: '-14px', rot: '32deg', color: '#F59E0B', delay: '35ms' },
  { tx: '-48px', ty: '18px', rot: '20deg', color: '#7EF0C5', delay: '40ms' },
  { tx: '50px', ty: '20px', rot: '-25deg', color: '#0F6E5C', delay: '20ms' },
  { tx: '-26px', ty: '-42px', rot: '48deg', color: '#F59E0B', delay: '45ms' },
  { tx: '28px', ty: '-40px', rot: '-42deg', color: '#3ECFA8', delay: '15ms' },
];

/**
 * Pure CSS transform + opacity celebration burst.
 * Zero canvas loop, zero blur, automatically silenced under prefers-reduced-motion.
 */
export function CelebrationBurst({ triggerKey, onComplete }: CelebrationBurstProps) {
  useEffect(() => {
    if (triggerKey <= 0) return;
    const timer = window.setTimeout(() => {
      onComplete?.();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [triggerKey, onComplete]);

  if (triggerKey <= 0) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit] z-20"
      aria-hidden="true"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="lf-confetti-dot"
          style={
            {
              backgroundColor: p.color,
              animationDelay: p.delay,
              '--lf-tx': p.tx,
              '--lf-ty': p.ty,
              '--lf-rot': p.rot,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
