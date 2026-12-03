import { strategyFor, type RequestLike } from './strategy'

const SCOPE = 'https://nadezhdakuzmich.github.io/hushbind/'

const get = (url: string, mode: RequestMode = 'no-cors'): RequestLike => ({
  method: 'GET',
  url,
  mode,
})

describe('service worker strategy', () => {
  it.each([
    [get(SCOPE, 'navigate'), 'network-first'],
    [get(`${SCOPE}assets/index-a1b2c3.js`), 'cache-first'],
    [get(`${SCOPE}assets/inter-latin-400.woff2`), 'cache-first'],
    [get(`${SCOPE}manifest.webmanifest`), 'network-first'],
    [get(`${SCOPE}icons/icon-192.png`), 'network-first'],
    // A page navigation is never served cache-first, even under assets/
    [get(`${SCOPE}assets/whatever`, 'navigate'), 'network-first'],
    // Not ours: another site, another project on the same github.io origin, or a POST
    [get('https://example.com/x.js'), 'bypass'],
    [get('https://nadezhdakuzmich.github.io/other-project/app.js'), 'bypass'],
    [{ method: 'POST', url: `${SCOPE}api`, mode: 'cors' }, 'bypass'],
  ] as const)('%o → %s', (request, strategy) => {
    expect(strategyFor(request, SCOPE)).toBe(strategy)
  })
})
