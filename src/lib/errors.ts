/**
 * The `name` of anything thrown, or ''.
 * Not `instanceof Error`: errors from another realm (iframe, IndexedDB or Web Crypto in tests)
 * are different classes with the same name. DOMException names are the stable part to check.
 *
 * @example if (errorName(error) === 'NotAllowedError') …
 */
export function errorName(error: unknown): string {
  return typeof error === 'object' && error !== null && 'name' in error ? String(error.name) : ''
}
