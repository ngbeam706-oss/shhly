import { Modal } from '@/components/Modal';
import { AnonymousAvatar } from '@/components/chat/AnonymousAvatar';
import { formatAbsoluteTime } from '@/utils/formatTime';
import type { PublicParticipant, RoomInfo } from '@/types/shhly';
import type { CountdownState } from '@/utils/roomExpiry';

interface RoomInfoModalProps {
  open: boolean;
  onClose: () => void;
  room: RoomInfo;
  member: PublicParticipant;
  countdown: CountdownState;
  roomUrl: string;
}

export function RoomInfoModal({
  open,
  onClose,
  room,
  member,
  countdown,
  roomUrl,
}: RoomInfoModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Room Details">
      <div className="space-y-4 text-sm">
        <div className="flex items-center gap-3 rounded-[12px] border border-[#2B2B35] bg-[#20202A] p-3">
          <AnonymousAvatar
            avatarKey={member.avatar_key}
            displayName={member.display_name}
          />
          <div>
            <p className="text-xs text-[#71717A]">Your anonymous identity</p>
            <p className="font-semibold text-[#FAFAFA]">{member.display_name}</p>
          </div>
        </div>

        <dl className="space-y-2.5 rounded-[12px] border border-[#2B2B35] bg-[#111116] p-3.5">
          <div className="flex justify-between gap-4">
            <dt className="text-[#71717A]">Room</dt>
            <dd className="font-semibold text-[#FAFAFA]">#{room.slug}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#71717A]">Created</dt>
            <dd className="text-[#A1A1AA]">{formatAbsoluteTime(room.created_at)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#71717A]">Expires</dt>
            <dd className="text-[#A1A1AA]">{formatAbsoluteTime(room.expires_at)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#71717A]">Remaining</dt>
            <dd className="font-semibold text-[#C4B5FD] tabular-nums">{countdown.label}</dd>
          </div>
        </dl>

        <div className="space-y-1">
          <p className="text-xs text-[#71717A]">Share link</p>
          <p className="truncate rounded-[8px] border border-[#2B2B35] bg-[#20202A] px-3 py-2 text-xs text-[#A1A1AA]">
            {roomUrl}
          </p>
        </div>

        <p className="text-xs leading-relaxed text-[#71717A]">
          This room expires permanently 24 hours after creation. Joining or sending messages never resets the timer.
        </p>
      </div>
    </Modal>
  );
}
