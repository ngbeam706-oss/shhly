import { Users } from 'lucide-react';

interface ParticipantCountProps {
  count: number;
}

export function ParticipantCount({ count }: ParticipantCountProps) {
  const label =
    count <= 1 ? 'Just you here' : `${count} people here`;

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]"
      aria-label={`${count} active participants`}
    >
      <Users className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
