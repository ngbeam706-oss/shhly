import { getAvatarVisual } from '@/utils/anonymousIdentity';

interface AnonymousAvatarProps {
  avatarKey: string;
  displayName: string;
  size?: 'sm' | 'md';
}

export function AnonymousAvatar({
  avatarKey,
  displayName,
  size = 'md',
}: AnonymousAvatarProps) {
  const { emoji, gradient, initials } = getAvatarVisual(avatarKey, displayName);
  const sizeClass = size === 'sm' ? 'h-7 w-7 text-sm' : 'h-9 w-9 text-base';

  return (
    <div
      aria-hidden="true"
      title={displayName}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} ring-1 ring-[#2B2B35] select-none ${sizeClass}`}
    >
      <span role="img" aria-label={displayName}>
        {emoji || initials}
      </span>
    </div>
  );
}
