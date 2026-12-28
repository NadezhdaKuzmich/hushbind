/** From this much skew on, codes stop matching: verification allows one 30 s window either way. */
export const SKEW_LIMIT_MS = 30_000

/**
 * How far this device's clock is from the server's, in ms: positive = this device is ahead.
 * The server stamped `Date` somewhere during the request, so the middle is the best guess.
 * HTTP dates have whole seconds: the real server time is half a second later on average.
 */
export function skewFromResponse(
  sentAt: number,
  receivedAt: number,
  dateHeader: string | null,
): number | null {
  if (!dateHeader) return null
  const serverTime = Date.parse(dateHeader)
  if (Number.isNaN(serverTime)) return null
  return (sentAt + receivedAt) / 2 - (serverTime + 500)
}

export interface MeasureSkewOptions {
  /** Our own site. Never a third-party time server: nobody else learns that the app is open. */
  url: string
  fetch?: typeof fetch
  now?: () => number
  online?: () => boolean
}

/** Asks our own site for its time. `null` offline, on any error, or without a `Date` header. */
export async function measureSkew({
  url,
  fetch: fetchFn = fetch,
  now = () => Date.now(),
  online = () => navigator.onLine,
}: MeasureSkewOptions): Promise<number | null> {
  if (!online()) return null
  try {
    const sentAt = now()
    // HEAD: the service worker lets it through. A GET could come from its cache with an old Date
    const response = await fetchFn(url, { method: 'HEAD', cache: 'no-store' })
    return skewFromResponse(sentAt, now(), response.headers.get('Date'))
  } catch {
    return null
  }
}
