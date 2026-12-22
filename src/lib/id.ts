let counter = 0;

export function createId(): string {
  const cryptoObject = globalThis.crypto;
  if (cryptoObject && typeof cryptoObject.randomUUID === 'function') {
    return cryptoObject.randomUUID();
  }
  counter += 1;
  return `id-${Date.now().toString(36)}-${counter}`;
}
