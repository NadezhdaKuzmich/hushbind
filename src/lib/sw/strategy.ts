/** How the service worker answers one request. */
export type Strategy = 'network-first' | 'cache-first' | 'bypass'

export interface RequestLike {
  method: string
  url: string
  mode: RequestMode
}

/**
 * Picks a caching strategy. Pure, so it is tested like any function.
 * - not ours (another origin, outside the app's scope) or not GET → leave it alone;
 * - `assets/…` → cache first: the file name contains a hash of its content, it never changes;
 * - everything else (the page, manifest, icons) → network first, cache only when offline,
 *   so an online visit always gets the newest version.
 */
export function strategyFor(request: RequestLike, scope: string): Strategy {
  if (request.method !== 'GET') return 'bypass'
  const url = new URL(request.url)
  const base = new URL(scope)
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return 'bypass'
  if (request.mode !== 'navigate' && url.pathname.startsWith(`${base.pathname}assets/`)) {
    return 'cache-first'
  }
  return 'network-first'
}
