import { normalizeMoveName } from './moves';

const MYTHOLOGY = [
  'Osiris', 'Isis', 'Horus', 'Anubis', 'Thoth', 'Sekhmet', 'Bastet', 'Hathor', 'Nephthys',
  'Sobek', 'Khonsu', 'Wepwawet', 'Amun', 'Ptah', 'Selene', 'Artemis', 'Athena', 'Hades',
  'Apollo', 'Hermes', 'Kali', 'Thor', 'Loki', 'Freya', 'Odin', 'Fenrir', 'Morrigan',
];

const ELEMENTS = [
  'Fire', 'Frost', 'Storm', 'Ember', 'Tide', 'Quake', 'Gale', 'Cinder', 'Torrent', 'Blaze',
  'Thunder', 'Glacier', 'Magma', 'Zephyr', 'Mist', 'Spark', 'Avalanche', 'Monsoon', 'Solar',
  'Lunar', 'Nova', 'Vapor', 'Ash', 'Thorn',
];

const SCI_FI = [
  'Borg', 'Cylon', 'Nexus', 'Replicant', 'Sentinel', 'Wraith', 'Titan', 'Oracle', 'Glitch',
  'Vortex', 'Photon', 'Quantum', 'Android', 'Drone', 'Halo', 'Onyx', 'Nebula', 'Pulsar',
  'Voidling', 'Ravager', 'Marauder', 'Cortex', 'Singularity',
];

const PREFIXES = [
  'Neo', 'Hyper', 'Astro', 'Cyber', 'Omni', 'Prime', 'Zero', 'Iron', 'Crystal', 'Shadow',
  'Solar', 'Dark', 'Chrono', 'Plasma', 'Aero',
];

const NOUNS = [
  'Fang', 'Claw', 'Spire', 'Core', 'Shard', 'Wing', 'Pulse', 'Rune', 'Blade', 'Horn',
  'Eye', 'Talon', 'Crown', 'Veil', 'Hammer', 'Comet',
];

const SYLLABLES = [
  'ka', 'zo', 'mi', 'ru', 'tha', 'vel', 'nor', 'ix', 'sha', 'dor', 'lyn', 'qua', 'zen',
  'vok', 'pi', 'rax', 'sol', 'um', 'nyx', 'tera', 'gol', 'dra', 'mel', 'tir', 'vas', 'oth',
];

function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function* candidateNames(): Generator<string> {
  for (const name of shuffled([...MYTHOLOGY, ...ELEMENTS, ...SCI_FI])) {
    yield name;
  }

  const combined: string[] = [];
  for (const prefix of PREFIXES) {
    for (const noun of NOUNS) {
      combined.push(`${prefix}${noun}`);
    }
  }
  for (const name of shuffled(combined)) {
    yield name;
  }

  while (true) {
    const parts = Math.random() < 0.5 ? 2 : 3;
    let raw = '';
    for (let i = 0; i < parts; i += 1) {
      raw += pickOne(SYLLABLES);
    }
    yield raw.charAt(0).toUpperCase() + raw.slice(1);
  }
}

function toKeySet(taken: Iterable<string>): Set<string> {
  const keys = new Set<string>();
  for (const name of taken) {
    keys.add(normalizeMoveName(name).toLowerCase());
  }
  return keys;
}

export function generateNiceName(taken: Iterable<string> = []): string {
  const used = toKeySet(taken);
  let inspected = 0;

  for (const candidate of candidateNames()) {
    if (!used.has(candidate.toLowerCase())) {
      return candidate;
    }
    inspected += 1;
    if (inspected > 4000) {
      break;
    }
  }

  let suffix = 2;
  while (used.has(`Nova${suffix}`.toLowerCase())) {
    suffix += 1;
  }
  return `Nova${suffix}`;
}

export function generateReplacementName(names: readonly string[], current: string): string {
  const others = names.filter((name) => name !== current);
  return generateNiceName(others);
}
