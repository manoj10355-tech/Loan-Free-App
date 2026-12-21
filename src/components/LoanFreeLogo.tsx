import { useId } from 'react';

interface LoanFreeLogoProps {
  variant?: 'icon' | 'wordmark' | 'lockup';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoanFreeLogo({
  variant = 'wordmark',
  theme = 'light',
  size = 'md',
  className = '',
}: LoanFreeLogoProps) {
  const gradId = useId();
  const iconDims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const wordColor = theme === 'dark' ? 'text-white' : 'text-[#101E2B]';
  const freeColor = theme === 'dark' ? 'text-[#3ECFA8]' : 'text-[#0E7D67]';
  const subColor = theme === 'dark' ? 'text-slate-300' : 'text-[#5D6B78]';

  const mark = (
    <svg
      viewBox="0 0 64 64"
      className={`${iconDims} shrink-0 block`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0F9476" />
          <stop offset="55%" stopColor="#0B715B" />
          <stop offset="100%" stopColor="#064A3C" />
        </linearGradient>
      </defs>
      <rect
        width="64"
        height="64"
        rx="16"
        fill={`url(#${gradId})`}
        stroke={theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'none'}
        strokeWidth={theme === 'dark' ? 1.5 : 0}
      />
      <path
        d="M32 18.5A15.5 15.5 0 1 0 47.5 34"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M25.5 34.5L31.5 40.5L46 24.5"
        fill="none"
        stroke="#8CF7CE"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === 'icon') {
    return <span className={`inline-flex shrink-0 ${className}`}>{mark}</span>;
  }

  if (variant === 'wordmark') {
    return (
      <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
        {mark}
        <span
          className={`${textSize} font-extrabold tracking-tight leading-none ${wordColor}`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Loan<span className={freeColor}>Free</span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3.5 ${className}`}>
      {mark}
      <span className="flex flex-col text-left">
        <span
          className={`${textSize} font-extrabold tracking-tight leading-tight ${wordColor}`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Loan<span className={freeColor}>Free</span>
        </span>
        <span className={`text-xs font-medium tracking-normal mt-0.5 ${subColor}`}>
          Pay smart. Finish sooner.
        </span>
      </span>
    </span>
  );
}
