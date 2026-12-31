import { CODE_DIGITS, matchTotp } from '../totp'

export type CheckResult =
  | { status: 'match' }
  | { status: 'mismatch'; attemptsLeft: number }
  /** Too many wrong codes. `unlocksAt` is Unix seconds. */
  | { status: 'locked'; unlocksAt: number }
  | { status: 'invalid' }
  /** The right code, but it was already accepted once: wait for the next one. */
  | { status: 'reused' }

/** What a verifier remembers. Plain numbers, so it can be saved and survive a reload. */
export interface VerifierState {
  failures: number
  /** Unix seconds of the last lock, or `null`. */
  lockedAt: number | null
  /** Time step of the last accepted code, or `null`. */
  lastAcceptedStep: number | null
}

export interface VerifierOptions {
  /** Wrong codes allowed before locking (threat model T1). */
  maxAttempts?: number
  /** How long the lock lasts. Long enough to hang up and call back. */
  lockSeconds?: number
  /** Saved state to start from: "reload the app" must not reset the tries. */
  state?: VerifierState
  /** Called after every change of the state, to save it. */
  onChange?: (state: VerifierState) => void
}

export interface Verifier {
  /** Checks a code heard on a call. Format errors don't burn an attempt. */
  check: (input: string, unixSeconds: number) => Promise<CheckResult>
  /** Unix seconds when the lock ends, or `null` if not locked. Doesn't count as a try. */
  lockedUntil: (unixSeconds: number) => number | null
}

const CODE_PATTERN = new RegExp(`^\\d{${String(CODE_DIGITS)}}$`)

/**
 * Checks codes heard on a call, with an attempt limit and a timed lock.
 * After `maxAttempts` wrong codes it locks for `lockSeconds`: the UI then tells the person
 * to hang up and call back on a known number. A timed lock, not a permanent one:
 * the next real call next week must still be checkable.
 * Each code is accepted once (RFC 6238 §5.2): a code overheard after a successful check is refused.
 * Time is passed in, never read inside: the verifier stays pure and easy to test.
 */
export function createVerifier(
  checkKey: CryptoKey,
  { maxAttempts = 3, lockSeconds = 300, state, onChange }: VerifierOptions = {},
): Verifier {
  let failures = state?.failures ?? 0
  let lockedAt = state?.lockedAt ?? null
  let lastAcceptedStep = state?.lastAcceptedStep ?? null

  function changed() {
    onChange?.({ failures, lockedAt, lastAcceptedStep })
  }

  function lockedUntil(unixSeconds: number): number | null {
    if (lockedAt === null) return null
    const until = lockedAt + lockSeconds
    if (unixSeconds < until) return until
    // Lock is over: start fresh
    lockedAt = null
    failures = 0
    changed()
    return null
  }

  async function check(input: string, unixSeconds: number): Promise<CheckResult> {
    const until = lockedUntil(unixSeconds)
    if (until !== null) return { status: 'locked', unlocksAt: until }

    const code = input.replace(/\s+/g, '')
    if (!CODE_PATTERN.test(code)) return { status: 'invalid' }

    const step = await matchTotp(checkKey, code, unixSeconds)
    // A replay is not a wrong guess: it doesn't burn a try
    if (step !== null && lastAcceptedStep !== null && step <= lastAcceptedStep) {
      return { status: 'reused' }
    }
    if (step !== null) {
      lastAcceptedStep = step
      failures = 0
      changed()
      return { status: 'match' }
    }
    failures++
    if (failures >= maxAttempts) {
      lockedAt = unixSeconds
      changed()
      return { status: 'locked', unlocksAt: unixSeconds + lockSeconds }
    }
    changed()
    return { status: 'mismatch', attemptsLeft: maxAttempts - failures }
  }

  return { check, lockedUntil }
}
