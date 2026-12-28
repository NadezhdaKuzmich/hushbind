/**
 * Trusted Types: with `require-trusted-types-for 'script'` in the CSP, the browser refuses a
 * plain string in dangerous places (innerHTML, script src, a service worker URL…). Only values
 * made by a policy are accepted, and the CSP allows exactly one policy: `hushbind`.
 * So every such place in the app goes through the checks below — XSS through those sinks
 * needs a bug here, not anywhere in the code or in a dependency.
 *
 * Browsers without Trusted Types (older ones) ignore the CSP directive; there we pass the
 * checked string as is.
 *
 * @see https://developer.mozilla.org/docs/Web/API/Trusted_Types_API
 */

// Not in TypeScript's DOM types yet: only what we use
interface ScriptUrlPolicy {
  createScriptURL: (url: string) => unknown
}
interface TrustedTypesFactory {
  createPolicy: (
    name: string,
    rules: { createScriptURL: (url: string) => string },
  ) => ScriptUrlPolicy
}

/** The only scripts we ever load by URL: our own service worker, from our own origin. */
export function checkScriptUrl(url: string, base: string = document.baseURI): string {
  const parsed = new URL(url, base)
  if (parsed.origin !== new URL(base).origin || !parsed.pathname.endsWith('/sw.js')) {
    throw new TypeError(`Blocked script URL: ${parsed.href}`)
  }
  return parsed.href
}

let policy: ScriptUrlPolicy | null | undefined

function getPolicy(): ScriptUrlPolicy | null {
  if (policy === undefined) {
    const factory = (globalThis as { trustedTypes?: TrustedTypesFactory }).trustedTypes
    // Created once: the CSP rejects a second policy with the same name
    policy = factory ? factory.createPolicy('hushbind', { createScriptURL: checkScriptUrl }) : null
  }
  return policy
}

/**
 * A script URL the browser will accept. Typed as `string` for the DOM APIs that take one;
 * at runtime it is a TrustedScriptURL where the browser supports Trusted Types.
 */
export function trustedScriptUrl(url: string): string {
  const current = getPolicy()
  return current ? (current.createScriptURL(url) as string) : checkScriptUrl(url)
}
