const encoder = new TextEncoder();
const HEX_PATTERN = /^(?:[0-9a-fA-F]{2})*$/;

export const KEY_BYTES = 32;

export function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

export function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  if (!HEX_PATTERN.test(hex)) {
    throw new Error('Invalid hex string');
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function randomKeyHex(): string {
  const bytes = new Uint8Array(KEY_BYTES);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function randomIndex(count: number): number {
  if (!Number.isInteger(count) || count <= 0) {
    throw new RangeError('randomIndex(count) needs a positive integer');
  }
  const range = 0x1_0000_0000;
  const limit = Math.floor(range / count) * count;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % count;
}

export async function hmacSha256Hex(keyHex: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    hexToBytes(keyHex),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return bytesToHex(new Uint8Array(signature));
}

export function commitMove(keyHex: string, moveName: string): Promise<string> {
  return hmacSha256Hex(keyHex, moveName);
}

function constantTimeEqualHex(a: string, b: string): boolean {
  const left = a.toLowerCase();
  const right = b.toLowerCase();
  if (left.length !== right.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) {
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return diff === 0;
}

export interface CommitmentCheck {
  keyHex: string;
  moveName: string;
  commitment: string;
}

export async function verifyCommitment({
  keyHex,
  moveName,
  commitment,
}: CommitmentCheck): Promise<boolean> {
  const recomputed = await commitMove(keyHex, moveName);
  return constantTimeEqualHex(recomputed, commitment);
}
