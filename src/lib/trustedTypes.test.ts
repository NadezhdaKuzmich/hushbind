import { checkScriptUrl } from './trustedTypes'

const BASE = 'https://nadezhdakuzmich.github.io/hushbind/'

describe('Trusted Types policy', () => {
  it('lets our own service worker through', () => {
    expect(checkScriptUrl('/hushbind/sw.js', BASE)).toBe(`${BASE}sw.js`)
    expect(checkScriptUrl('sw.js', BASE)).toBe(`${BASE}sw.js`)
  })

  it.each([
    ['https://evil.example/sw.js'],
    ['//evil.example/sw.js'],
    ['/hushbind/assets/index.js'],
    ['javascript:alert(1)'],
    ['data:text/javascript,alert(1)'],
    ['/hushbind/sw.js.evil'],
  ])('blocks %s', (url) => {
    expect(() => checkScriptUrl(url, BASE)).toThrow(TypeError)
  })
})

describe('trustedScriptUrl', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'trustedTypes')
    vi.resetModules()
  })

  it('goes through one `hushbind` policy, created once', async () => {
    const createPolicy = vi.fn(
      (_name: string, rules: { createScriptURL: (url: string) => string }) => ({
        createScriptURL: (url: string) => ({ trusted: rules.createScriptURL(url) }),
      }),
    )
    Object.defineProperty(globalThis, 'trustedTypes', {
      configurable: true,
      value: { createPolicy },
    })
    // Fresh module: the policy is cached at module level
    const { trustedScriptUrl } = await import('./trustedTypes')

    const first = trustedScriptUrl('sw.js')
    trustedScriptUrl('sw.js')
    expect(first).toEqual({ trusted: new URL('sw.js', document.baseURI).href })
    expect(createPolicy).toHaveBeenCalledOnce()
    expect(createPolicy).toHaveBeenCalledWith('hushbind', expect.any(Object))
    expect(() => trustedScriptUrl('https://evil.example/sw.js')).toThrow(TypeError)
  })

  it('still checks the URL where the browser has no Trusted Types', async () => {
    const { trustedScriptUrl } = await import('./trustedTypes')
    expect(trustedScriptUrl('sw.js')).toBe(new URL('sw.js', document.baseURI).href)
    expect(() => trustedScriptUrl('https://evil.example/sw.js')).toThrow(TypeError)
  })
})
