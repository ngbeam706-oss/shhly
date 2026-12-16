import type { ConnectionState } from '@/types/shhly';

interface ConnectionIndicatorProps {
  state: ConnectionState;
}

const STATE_CONFIG: Record<
  ConnectionState,
  { label: string; dotClass: string; textClass: string }
> = {
  connected: {
    label: 'Connected',
    dotClass: 'bg-[#22C55E]',
    textClass: 'text-[#A1A1AA]',
  },
  reconnecting: {
    label: 'Reconnecting...',
    dotClass: 'bg-[#F59E0B] animate-pulse',
    textClass: 'text-[#F59E0B]',
  },
  offline: {
    label: 'Offline',
    dotClass: 'bg-[#EF4444]',
    textClass: 'text-[#EF4444]',
  },
  failed: {
    label: 'Connection failed',
    dotClass: 'bg-[#EF4444]',
    textClass: 'text-[#EF4444]',
  },
};

export function ConnectionIndicator({ state }: ConnectionIndicatorProps) {
  const cfg = STATE_CONFIG[state];

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs font-medium"
      role="status"
      aria-live="polite"
    >
      <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} aria-hidden="true" />
      <span className={cfg.textClass}>{cfg.label}</span>
    </div>
  );
}
