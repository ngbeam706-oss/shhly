const ADJECTIVES = [
  'Anonymous',
  'Silent',
  'Quiet',
  'Hidden',
  'Mystery',
  'Shadow',
  'Whisper',
  'Velvet',
  'Nebula',
  'Cosmic',
  'Silver',
  'Midnight',
  'Twilight',
  'Phantom',
  'Gentle',
  'Swift',
  'Clever',
  'Secret',
  'Stealth',
  'Astral',
];

const ANIMALS = [
  { name: 'Fox', key: 'fox' },
  { name: 'Panda', key: 'panda' },
  { name: 'Owl', key: 'owl' },
  { name: 'Wolf', key: 'wolf' },
  { name: 'Cat', key: 'cat' },
  { name: 'Bear', key: 'bear' },
  { name: 'Rabbit', key: 'rabbit' },
  { name: 'Penguin', key: 'penguin' },
  { name: 'Koala', key: 'koala' },
  { name: 'Tiger', key: 'tiger' },
  { name: 'Lion', key: 'lion' },
  { name: 'Frog', key: 'frog' },
  { name: 'Duck', key: 'duck' },
  { name: 'Otter', key: 'otter' },
  { name: 'Raccoon', key: 'raccoon' },
  { name: 'Deer', key: 'deer' },
  { name: 'Whale', key: 'whale' },
  { name: 'Dolphin', key: 'dolphin' },
  { name: 'Octopus', key: 'octopus' },
  { name: 'Bee', key: 'bee' },
];

function randomIndex(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export function generateAnonymousIdentity(): {
  display_name: string;
  avatar_key: string;
  public_sender_id: string;
} {
  const adj = ADJECTIVES[randomIndex(ADJECTIVES.length)];
  const animal = ANIMALS[randomIndex(ANIMALS.length)];
  const randBytes = new Uint8Array(6);
  crypto.getRandomValues(randBytes);
  const publicSenderId = Array.from(randBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {
    display_name: `${adj} ${animal.name}`,
    avatar_key: animal.key,
    public_sender_id: `u_${publicSenderId}`,
  };
}
