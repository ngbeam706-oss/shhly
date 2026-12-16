import type { PublicParticipant } from '@/types/shhly';

export interface StoredRoomIdentity extends PublicParticipant {
  participant_token: string;
}

const STORAGE_PREFIX = 'shhly_identity_';
const memoryFallback = new Map<string, StoredRoomIdentity>();

function storageKey(slug: string): string {
  return `${STORAGE_PREFIX}${slug}`;
}

export function getStoredRoomIdentity(slug: string): StoredRoomIdentity | null {
  const key = storageKey(slug);

  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredRoomIdentity>;
      if (
        typeof parsed.participant_token === 'string' &&
        typeof parsed.public_sender_id === 'string' &&
        typeof parsed.display_name === 'string' &&
        typeof parsed.avatar_key === 'string'
      ) {
        return parsed as StoredRoomIdentity;
      }
    }
  } catch {
    // Fallback if localStorage is restricted
  }

  try {
    const rawSession = window.sessionStorage.getItem(key);
    if (rawSession) {
      return JSON.parse(rawSession) as StoredRoomIdentity;
    }
  } catch {
    // Ignore
  }

  return memoryFallback.get(key) ?? null;
}

export function saveStoredRoomIdentity(slug: string, identity: StoredRoomIdentity): void {
  const key = storageKey(slug);
  const serialized = JSON.stringify(identity);
  memoryFallback.set(key, identity);

  try {
    window.localStorage.setItem(key, serialized);
    return;
  } catch {
    // Fallback to sessionStorage
  }

  try {
    window.sessionStorage.setItem(key, serialized);
  } catch {
    // Kept in memoryFallback
  }
}

export function clearStoredRoomIdentity(slug: string): void {
  const key = storageKey(slug);
  memoryFallback.delete(key);

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }

  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export interface AvatarVisual {
  emoji: string;
  gradient: string;
  initials: string;
}

const AVATAR_MAP: Record<string, { emoji: string; gradient: string }> = {
  fox: { emoji: '🦊', gradient: 'from-orange-500/80 to-amber-600/80' },
  panda: { emoji: '🐼', gradient: 'from-slate-500/80 to-zinc-700/80' },
  owl: { emoji: '🦉', gradient: 'from-violet-500/80 to-indigo-700/80' },
  wolf: { emoji: '🐺', gradient: 'from-indigo-500/80 to-slate-700/80' },
  cat: { emoji: '🐱', gradient: 'from-pink-500/80 to-purple-600/80' },
  bear: { emoji: '🐻', gradient: 'from-amber-600/80 to-stone-700/80' },
  rabbit: { emoji: '🐰', gradient: 'from-fuchsia-500/80 to-purple-600/80' },
  penguin: { emoji: '🐧', gradient: 'from-sky-500/80 to-blue-700/80' },
  koala: { emoji: '🐨', gradient: 'from-teal-500/80 to-emerald-700/80' },
  tiger: { emoji: '🐯', gradient: 'from-amber-500/80 to-orange-700/80' },
  lion: { emoji: '🦁', gradient: 'from-yellow-500/80 to-amber-700/80' },
  frog: { emoji: '🐸', gradient: 'from-emerald-500/80 to-green-700/80' },
  duck: { emoji: '🦆', gradient: 'from-cyan-500/80 to-teal-700/80' },
  otter: { emoji: '🦦', gradient: 'from-purple-500/80 to-violet-800/80' },
  raccoon: { emoji: '🦝', gradient: 'from-zinc-500/80 to-slate-700/80' },
  deer: { emoji: '🦌', gradient: 'from-rose-500/80 to-amber-700/80' },
  whale: { emoji: '🐳', gradient: 'from-blue-500/80 to-indigo-700/80' },
  dolphin: { emoji: '🐬', gradient: 'from-sky-400/80 to-cyan-700/80' },
  octopus: { emoji: '🐙', gradient: 'from-violet-500/80 to-fuchsia-700/80' },
  bee: { emoji: '🐝', gradient: 'from-yellow-400/80 to-amber-600/80' },
};

export function getAvatarVisual(avatarKey: string, displayName: string): AvatarVisual {
  const normalizedKey = avatarKey.toLowerCase();
  const entry = AVATAR_MAP[normalizedKey] ?? {
    emoji: '👻',
    gradient: 'from-violet-500/80 to-purple-800/80',
  };

  const parts = displayName.trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

  return {
    emoji: entry.emoji,
    gradient: entry.gradient,
    initials,
  };
}
