import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F0F5F3] via-[#E6EFEC] to-[#D8E7E2] text-[#0F1D21] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="w-8 h-8 text-[#0D7A5F] mb-2" strokeWidth={1.6} />
        <span className="text-sm font-medium text-[#2A3F42]">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
