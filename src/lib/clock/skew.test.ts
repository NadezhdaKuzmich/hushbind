import { measureSkew, skewFromResponse, SKEW_LIMIT_MS } from './skew'

const SERVER = Date.UTC(2026, 11, 28, 12, 0, 0)
const HTTP_DATE = new Date(SERVER).toUTCString()

describe('skewFromResponse', () => {
  it('takes the middle of the request, plus half a second for the rounded date', () => {
    // Sent 1 s before and received 1 s after the server's second: the clocks agree
    expect(skewFromResponse(SERVER - 500, SERVER + 1500, HTTP_DATE)).toBe(0)
  })

  it('is positive when this device is ahead and negative when it is behind', () => {
    const fiveMinutes = 5 * 60_000
    expect(
      skewFromResponse(SERVER + 500 + fiveMinutes, SERVER + 500 + fiveMinutes, HTTP_DATE),
    ).toBe(fiveMinutes)
    expect(
      skewFromResponse(SERVER + 500 - fiveMinutes, SERVER + 500 - fiveMinutes, HTTP_DATE),
    ).toBe(-fiveMinutes)
  })

  it.each([null, '', 'not a date'])('has no answer for the Date header %o', (header) => {
    expect(skewFromResponse(SERVER, SERVER, header)).toBeNull()
  })

  it('limit is one code window', () => {
    expect(SKEW_LIMIT_MS).toBe(30_000)
  })
})

describe('measureSkew', () => {
  const answer = (date: string | null) =>
    vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response(null, { headers: date ? { Date: date } : {} })),
    )

  it('asks our own site with HEAD, past every cache', async () => {
    const fetchFn = answer(HTTP_DATE)
    let time = SERVER
    const skew = await measureSkew({
      url: '/hushbind/',
      fetch: fetchFn,
      now: () => (time += 250),
      online: () => true,
    })
    expect(fetchFn).toHaveBeenCalledWith('/hushbind/', { method: 'HEAD', cache: 'no-store' })
    // Sent at +250, received at +500: middle +375, server second +500
    expect(skew).toBe(-125)
  })

  it('does not ask when offline', async () => {
    const fetchFn = answer(HTTP_DATE)
    expect(await measureSkew({ url: '/', fetch: fetchFn, online: () => false })).toBeNull()
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('has no answer on a network error or without a Date header', async () => {
    const failing = vi.fn<typeof fetch>(() => Promise.reject(new TypeError('Failed to fetch')))
    expect(await measureSkew({ url: '/', fetch: failing, online: () => true })).toBeNull()
    expect(await measureSkew({ url: '/', fetch: answer(null), online: () => true })).toBeNull()
  })

  it('uses the network stub in unit tests by default: nothing leaves the machine', async () => {
    expect(await measureSkew({ url: '/', online: () => true })).toBeNull()
  })
})
