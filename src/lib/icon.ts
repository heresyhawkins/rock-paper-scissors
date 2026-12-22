const KNOWN_EMOJI: Record<string, string> = {
  rock: '🪨',
  paper: '📄',
  scissors: '✂️',
  fire: '🔥',
  ember: '🔥',
  blaze: '🔥',
  magma: '🌋',
  frost: '❄️',
  ice: '🧊',
  glacier: '🧊',
  storm: '⛈️',
  thunder: '⚡',
  spark: '⚡',
  photon: '✨',
  tide: '🌊',
  water: '💧',
  torrent: '🌊',
  gale: '🌪️',
  zephyr: '🌬️',
  mist: '🌫️',
  vapor: '🌫️',
  quake: '🌋',
  earth: '🌍',
  solar: '☀️',
  lunar: '🌙',
  nova: '💥',
  comet: '☄️',
  nebula: '🌌',
  voidling: '🌑',
  borg: '🤖',
  android: '🤖',
  drone: '🛸',
  cylon: '👾',
  glitch: '👾',
  wraith: '👻',
  titan: '🗿',
  oracle: '🔮',
  vortex: '🌀',
  halo: '😇',
  onyx: '⬛',
  pulsar: '🌟',
  sentinel: '🛡️',
  raptor: '🦖',
  dragon: '🐉',
  wolf: '🐺',
  serpent: '🐍',
  scorpion: '🦂',
  spider: '🕷️',
  eagle: '🦅',
};

const FALLBACK_EMOJI = [
  '💠', '🔮', '⚡', '🌀', '🛡️', '🗡️', '🏹', '⚔️', '🧿', '🔱', '🌟', '☄️',
  '🪐', '🧬', '🕹️', '👾', '🤖', '🦾', '🐉', '🦅', '🐍', '🦂', '🕷️', '🐺',
  '🦊', '🦁', '🐙', '🦈', '🌪️', '🔥', '❄️', '🌊',
];

export function hashName(name: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < name.length; i += 1) {
    hash ^= name.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function emojiFor(name: string): string {
  const normalized = name.trim().toLowerCase();
  const direct = KNOWN_EMOJI[normalized];
  if (direct) {
    return direct;
  }
  for (const [key, emoji] of Object.entries(KNOWN_EMOJI)) {
    if (normalized.includes(key)) {
      return emoji;
    }
  }
  return FALLBACK_EMOJI[hashName(normalized) % FALLBACK_EMOJI.length];
}

export function hueFor(name: string): number {
  return hashName(name.trim().toLowerCase()) % 360;
}
