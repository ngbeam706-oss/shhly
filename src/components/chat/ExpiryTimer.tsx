import { Clock } from 'lucide-react';
import type { CountdownState } from '@/utils/roomExpiry';

interface ExpiryTimerProps {
  countdown: CountdownState;
  compact?: boolean;
}

export function ExpiryTimer({ countdown, compact = false }: ExpiryTimerProps) {
  const colorClass =
    countdown.urgency === 'expired' || countdown.urgency === 'strong-warning'
      ? 'text-[#EF4444]'
      : countdown.urgency === 'amber'
        ? 'text-[#F59E0B]'
        : countdown.urgency === 'soft-amber'
          ? 'text-amber-300'
          : 'text-[#71717A]';

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums transition-colors ${colorClass}`}
      title={`Expires in ${countdown.label}`}
      aria-label={`Room expires in ${countdown.label}`}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? countdown.shortLabel : countdown.label}</span>
    </div>
  );
}
