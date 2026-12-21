import { useEffect } from 'react';
import { AlertCircle, Award, CheckCircle2, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'milestone';
}

interface ToastNoticeProps {
  toast: ToastItem | null;
  onDismiss: () => void;
}

/**
 * Calm, non-blocking toast notification animated strictly with transform & opacity.
 * Sits clear of the fixed bottom navigation bar on mobile.
 */
export function ToastNotice({ toast, onDismiss }: ToastNoticeProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.tone === 'error';
  const isMilestone = toast.tone === 'milestone';

  const Icon = isError ? AlertCircle : isMilestone ? Award : CheckCircle2;

  return (
    <div
      key={toast.id}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
      className="lf-toast"
      style={{
        backgroundColor: isError ? 'var(--lf-red-bg)' : 'var(--lf-surface)',
        borderColor: isError
          ? 'var(--lf-red)'
          : isMilestone
          ? 'var(--lf-primary)'
          : 'var(--lf-border)',
        color: isError ? 'var(--lf-red-text)' : 'var(--lf-text)',
      }}
    >
      <Icon
        className="w-5 h-5 shrink-0"
        style={{
          color: isError ? 'var(--lf-red)' : 'var(--lf-primary)',
        }}
        aria-hidden="true"
      />
      <span className="text-sm font-medium leading-snug flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer transition-opacity shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
