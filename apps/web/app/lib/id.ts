/**
 * A random id for songs, versions and presentation items.
 * Uses getRandomValues, not randomUUID: randomUUID needs a secure context, and the
 * dev site is opened over plain http from phones on the Wi-Fi.
 */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}
