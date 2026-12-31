import {
  createVerifier,
  deriveDirectionalKeys,
  type DirectionalKeys,
  type PairingResult,
  type Verifier,
} from '../../lib/crypto'
import { pairSecretBytes, type Pair, type VaultStore } from '../../lib/store'
import { clearCheckState, loadCheckState, saveCheckState } from './checkState'

/**
 * The list of pairs for React: loads once, then pushes every change to subscribers.
 * Screens read it through `usePairs()`, never through VaultStore directly.
 */
export interface PairsStore {
  /**
   * Opens the vault and loads the list. Same promise on every call, even a rejected one,
   * so `use()` can wait on it without looping.
   */
  load: () => Promise<void>
  /** Forgets failures (load and keys), so the next call tries again. For a "Try again" button. */
  retry: () => void
  subscribe: (listener: () => void) => () => void
  /** Current list. The same array until something changes. */
  getSnapshot: () => readonly Pair[]
  add: (name: string, result: PairingResult) => Promise<Pair>
  rename: (id: string, name: string) => Promise<void>
  remove: (id: string) => Promise<void>
  /**
   * Prove/check keys of a pair, derived once and kept in memory as non-extractable keys.
   * Same promise per pair, so `use()` can wait on it.
   */
  keysFor: (pair: Pair) => Promise<DirectionalKeys>
  /**
   * The caller check for a pair. One per pair, its state saved, so neither leaving the screen
   * nor reloading resets the attempt count or the lock. Synchronous: the key comes from `keysFor`.
   */
  verifierFor: (pairId: string, checkKey: CryptoKey) => Verifier
}

/**
 * Something that carries "the vault changed" between tabs: a BroadcastChannel in the app,
 * a fake in tests. A message never comes back to the tab that sent it.
 */
export interface ChangeSignal {
  postMessage: (message: 'changed') => void
  addEventListener: (type: 'message', listener: () => void) => void
}

export interface PairsStoreOptions {
  /** Tell other tabs about changes and hear theirs. Without it the store is single-tab. */
  signal?: ChangeSignal | null
}

/**
 * Plain functions in a closure, not a class: `store.subscribe` can be passed around
 * without losing `this` (see pitfall 26).
 */
export function createPairsStore(
  openVault: () => Promise<VaultStore>,
  { signal = null }: PairsStoreOptions = {},
): PairsStore {
  let vault: VaultStore | null = null
  let pairs: readonly Pair[] = []
  let loading: Promise<void> | null = null
  let failed = false
  const listeners = new Set<() => void>()
  const keys = new Map<string, Promise<DirectionalKeys>>()
  // Not cleared by retry(): a lock must survive "Try again"
  const verifiers = new Map<string, Verifier>()

  async function refresh(store: VaultStore) {
    pairs = await store.listPairs()
    // A pair removed (here or in another tab) must not leave its keys behind in memory
    const present = new Set(pairs.map((pair) => pair.id))
    for (const id of [...keys.keys(), ...verifiers.keys()]) {
      if (!present.has(id)) {
        keys.delete(id)
        verifiers.delete(id)
      }
    }
    for (const listener of listeners) listener()
  }

  // Another tab changed the vault: read it again, so this tab never shows a removed contact
  signal?.addEventListener('message', () => {
    if (vault) void refresh(vault)
  })

  function load(): Promise<void> {
    loading ??= openVault()
      .then(async (store) => {
        await refresh(store)
        vault = store
      })
      .catch((error: unknown) => {
        // Keep the rejected promise: React re-renders after an error, and a fresh
        // promise each time would mean endless retries instead of an error message
        failed = true
        throw error
      })
    return loading
  }

  function retry() {
    // Keys are cheap to derive again; dropping them also drops a failed derivation
    keys.clear()
    if (!failed) return
    failed = false
    loading = null
  }

  function keysFor(pair: Pair): Promise<DirectionalKeys> {
    let derived = keys.get(pair.id)
    if (!derived) {
      derived = deriveDirectionalKeys(pairSecretBytes(pair), pair.role)
      keys.set(pair.id, derived)
    }
    return derived
  }

  function verifierFor(pairId: string, checkKey: CryptoKey): Verifier {
    let verifier = verifiers.get(pairId)
    if (!verifier) {
      const state = loadCheckState(pairId)
      verifier = createVerifier(checkKey, {
        ...(state && { state }),
        onChange: (next) => {
          saveCheckState(pairId, next)
        },
      })
      verifiers.set(pairId, verifier)
    }
    return verifier
  }

  async function change<T>(action: (store: VaultStore) => Promise<T>): Promise<T> {
    await load()
    if (!vault) throw new Error('Vault is not open')
    const result = await action(vault)
    await refresh(vault)
    signal?.postMessage('changed')
    return result
  }

  return {
    load,
    retry,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot: () => pairs,
    add: (name, result) => change((store) => store.addPair(name, result)),
    rename: (id, name) => change((store) => store.renamePair(id, name)),
    remove: async (id) => {
      await change((store) => store.removePair(id))
      // A removed pair's keys must not outlive it in memory, nor its check state in storage
      keys.delete(id)
      verifiers.delete(id)
      clearCheckState(id)
    },
    keysFor,
    verifierFor,
  }
}
