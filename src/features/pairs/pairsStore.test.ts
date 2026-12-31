import type { PairingResult } from '../../lib/crypto'
import { openDb, VaultStore } from '../../lib/store'
import { createPairsStore, type ChangeSignal } from './pairsStore'

/** Fake BroadcastChannel network: delivers to every OTHER tab, never back to the sender. */
function createTabs() {
  const tabs: (() => void)[][] = []
  return (): ChangeSignal => {
    const mine: (() => void)[] = []
    tabs.push(mine)
    return {
      postMessage: () => {
        for (const other of tabs) {
          if (other !== mine) for (const listener of other) queueMicrotask(listener)
        }
      },
      addEventListener: (_type, listener) => {
        mine.push(listener)
      },
    }
  }
}

const RESULT: PairingResult = { role: 'initiator', pairSecret: new Uint8Array(32), sas: '000000' }

let dbCounter = 0
const openFreshVault = async () => VaultStore.open(await openDb(`pairs-${String(++dbCounter)}`))

describe('createPairsStore', () => {
  it('returns the same load promise every time', async () => {
    const store = createPairsStore(openFreshVault)
    expect(store.load()).toBe(store.load())
    await store.load()
    expect(store.getSnapshot()).toEqual([])
  })

  it('notifies subscribers and gives a new snapshot on change', async () => {
    const store = createPairsStore(openFreshVault)
    await store.load()
    const before = store.getSnapshot()
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)

    const mom = await store.add('Mom', RESULT)
    expect(listener).toHaveBeenCalled()
    expect(store.getSnapshot()).not.toBe(before)
    expect(store.getSnapshot().map((pair) => pair.name)).toEqual(['Mom'])

    await store.rename(mom.id, 'Mama')
    expect(store.getSnapshot().map((pair) => pair.name)).toEqual(['Mama'])

    unsubscribe()
    listener.mockClear()
    await store.remove(mom.id)
    expect(listener).not.toHaveBeenCalled()
    expect(store.getSnapshot()).toEqual([])
  })

  it('keeps the snapshot stable between reads', async () => {
    const store = createPairsStore(openFreshVault)
    await store.load()
    expect(store.getSnapshot()).toBe(store.getSnapshot())
  })

  it('keeps a failed load until retry() is called', async () => {
    const openVault = vi
      .fn<() => Promise<VaultStore>>()
      .mockRejectedValueOnce(new Error('blocked'))
      .mockImplementation(openFreshVault)
    const store = createPairsStore(openVault)

    const failed = store.load()
    await expect(failed).rejects.toThrow('blocked')
    // Same rejected promise: re-rendering must not trigger a new attempt
    expect(store.load()).toBe(failed)

    store.retry()
    const retried = store.load()
    expect(retried).not.toBe(failed)
    await expect(retried).resolves.toBeUndefined()
    expect(openVault).toHaveBeenCalledTimes(2)
  })

  it('derives keys once per pair and forgets them on removal', async () => {
    const store = createPairsStore(openFreshVault)
    const mom = await store.add('Mom', RESULT)
    const keys = store.keysFor(mom)
    expect(store.keysFor(mom)).toBe(keys)
    const { proveKey, checkKey } = await keys
    expect(proveKey).not.toBe(checkKey)

    await store.remove(mom.id)
    expect(store.keysFor(mom)).not.toBe(keys)
  })

  it('keeps one verifier per pair, also across retry()', async () => {
    const store = createPairsStore(openFreshVault)
    const mom = await store.add('Mom', RESULT)
    const { checkKey } = await store.keysFor(mom)
    const verifier = store.verifierFor(mom.id, checkKey)
    expect(store.verifierFor(mom.id, checkKey)).toBe(verifier)

    store.retry()
    expect(store.verifierFor(mom.id, checkKey)).toBe(verifier)

    await store.remove(mom.id)
    expect(store.verifierFor(mom.id, checkKey)).not.toBe(verifier)
  })

  it('keeps the lock after a reload, and forgets it when the pair is removed', async () => {
    const name = `pairs-reload-${String(++dbCounter)}`
    const openShared = async () => VaultStore.open(await openDb(name))
    const before = createPairsStore(openShared)
    const mom = await before.add('Mom', RESULT)
    const verifier = before.verifierFor(mom.id, (await before.keysFor(mom)).checkKey)
    const now = Date.now() / 1000
    for (let i = 0; i < 3; i++) await verifier.check('000000', now)
    expect(verifier.lockedUntil(now)).not.toBeNull()

    // A new store is what a reload gives: same storage, nothing in memory
    const after = createPairsStore(openShared)
    await after.load()
    const { checkKey } = await after.keysFor(mom)
    expect(after.verifierFor(mom.id, checkKey).lockedUntil(now)).not.toBeNull()

    await after.remove(mom.id)
    expect(localStorage.length).toBe(0)
  })

  it('shows changes made in another tab', async () => {
    const name = `pairs-tabs-${String(++dbCounter)}`
    const openShared = async () => VaultStore.open(await openDb(name))
    const newTab = createTabs()
    const tabA = createPairsStore(openShared, { signal: newTab() })
    const tabB = createPairsStore(openShared, { signal: newTab() })
    await Promise.all([tabA.load(), tabB.load()])

    const mom = await tabA.add('Mom', RESULT)
    await vi.waitFor(() => {
      expect(tabB.getSnapshot().map((pair) => pair.name)).toEqual(['Mom'])
    })

    // Removed in A: B drops it from the list and forgets its keys
    const keysInB = tabB.keysFor(mom)
    await tabA.remove(mom.id)
    await vi.waitFor(() => {
      expect(tabB.getSnapshot()).toEqual([])
    })
    expect(tabB.keysFor(mom)).not.toBe(keysInB)
  })

  it('ignores retry() when nothing failed', async () => {
    const store = createPairsStore(openFreshVault)
    const loaded = store.load()
    store.retry()
    expect(store.load()).toBe(loaded)
    await loaded
  })
})
