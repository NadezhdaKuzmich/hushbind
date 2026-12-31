import type { VerifierState } from '../../lib/crypto'

/**
 * Saved state of each pair's caller check: tries, lock, last accepted code step.
 * In localStorage, not the vault: it holds no secret, and it must be readable at once,
 * before any key is derived. Saved, so "reload the app" doesn't give a scammer fresh tries.
 */
const PREFIX = 'hushbind:check:'

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isOptionalCount(value: unknown): value is number | null {
  return value === null || isCount(value)
}

// Unix seconds come with a fraction (Date.now() / 1000)
function isOptionalTime(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0)
}

/** Anything odd in storage counts as no state: a fresh check is safe, a crash is not. */
export function loadCheckState(pairId: string): VerifierState | undefined {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PREFIX + pairId) ?? 'null')
    if (typeof parsed !== 'object' || parsed === null) return undefined
    const { failures, lockedAt, lastAcceptedStep } = parsed as Record<string, unknown>
    if (isCount(failures) && isOptionalTime(lockedAt) && isOptionalCount(lastAcceptedStep)) {
      return { failures, lockedAt, lastAcceptedStep }
    }
  } catch {
    // Private mode or broken JSON
  }
  return undefined
}

export function saveCheckState(pairId: string, state: VerifierState): void {
  try {
    localStorage.setItem(PREFIX + pairId, JSON.stringify(state))
  } catch {
    // Storage full or blocked: the check still works for this session
  }
}

export function clearCheckState(pairId: string): void {
  try {
    localStorage.removeItem(PREFIX + pairId)
  } catch {
    // Nothing to clean up then
  }
}
