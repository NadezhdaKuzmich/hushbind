/// <reference lib="webworker" />
// The service worker: makes the app open without a network after the first visit.
// Built as its own file, dist/sw.js (see the hushbind:sw plugin in vite.config.ts).
import { strategyFor } from '../lib/sw/strategy'

declare const self: ServiceWorkerGlobalScope
/** Changes on every build, so each deploy installs a fresh worker and a fresh cache. */
declare const __BUILD_ID__: string

const CACHE = `hushbind-${__BUILD_ID__}`
const SCOPE = self.registration.scope

/** Every built JS/CSS file, written by the build into precache.json. */
async function precacheList(): Promise<string[]> {
  const response = await fetch(new URL('precache.json', SCOPE), { cache: 'no-store' })
  const list: unknown = await response.json()
  return Array.isArray(list) ? list.filter((item): item is string => typeof item === 'string') : []
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const files = (await precacheList()).map((file) => new URL(file, SCOPE).href)
      // The page itself plus every screen's code: offline works even for screens never opened
      await cache.addAll([SCOPE, ...files])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('hushbind-') && name !== CACHE) await caches.delete(name)
      }
      await self.clients.claim()
    })(),
  )
})

/**
 * `ignoreVary`: servers may answer `Vary: Origin`, and module scripts are requested with an
 * Origin header while precaching sends none — the cache would treat them as different requests.
 */
const MATCH: CacheQueryOptions = { ignoreVary: true }

/** Hash routing: every page load is the same document, the scope URL. */
const cacheKey = (request: Request) => (request.mode === 'navigate' ? SCOPE : request)

async function networkFirst(request: Request): Promise<Response> {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(cacheKey(request), response.clone())
    return response
  } catch {
    return (await cache.match(cacheKey(request), MATCH)) ?? Response.error()
  }
}

async function cacheFirst(request: Request): Promise<Response> {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request, MATCH)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) await cache.put(request, response.clone())
  return response
}

self.addEventListener('fetch', (event) => {
  const strategy = strategyFor(event.request, SCOPE)
  if (strategy === 'bypass') return
  event.respondWith(
    strategy === 'cache-first' ? cacheFirst(event.request) : networkFirst(event.request),
  )
})
