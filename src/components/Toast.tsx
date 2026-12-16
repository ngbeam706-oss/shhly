import { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'warning' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  variant?: ToastVariant;
}

interface ToastProps {
  toast: ToastItem | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const variant = toast.variant ?? 'info';

  const icon =
    variant === 'success' ? (
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
    ) : variant === 'warning' ? (
      <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
    ) : variant === 'error' ? (
      <AlertTriangle className="h-4 w-4 shrink-0 text-[#EF4444]" aria-hidden="true" />
    ) : (
      <Info className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-message-in fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-3 rounded-[12px] border border-[#2B2B35] bg-[#20202A] px-4 py-3 text-sm text-[#FAFAFA] shadow-xl"
    >
      <div className="flex items-center gap-2.5">
        {icon}
        <span>{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[#A1A1AA] hover:bg-[#18181F] hover:text-[#FAFAFA]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
