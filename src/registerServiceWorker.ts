import { trustedScriptUrl } from './lib/trustedTypes'

/**
 * Turns on offline mode. Production only: in dev a worker would serve stale files during
 * hot reload. Waits for `load`: installing downloads every screen, which shouldn't compete
 * with the first paint.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  const register = () => {
    const base = import.meta.env.BASE_URL
    // A script URL: with Trusted Types on, only our policy may produce it
    navigator.serviceWorker
      .register(trustedScriptUrl(`${base}sw.js`), { scope: base })
      .catch(() => {
        // Private window or blocked storage: no offline mode, the app still works online
      })
  }

  // main.tsx awaits the locale first, so `load` may already be over: a listener would never fire
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
