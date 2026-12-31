import { Plural, Trans } from '@lingui/react/macro'
import { useEffect, useState } from 'react'
import { measureSkew, SKEW_LIMIT_MS } from '../lib/clock'
import styles from './ClockWarning.module.css'

const measureOwnSite = () => measureSkew({ url: import.meta.env.BASE_URL })

export interface ClockWarningProps {
  /** Skew in ms, or `null` when unknown. Tests pass their own. */
  measure?: () => Promise<number | null>
}

/**
 * Codes come from the clock: a phone 30 s off gets codes the other phone rejects (threat
 * model T7). Checked once per visit, online only, against our own site's time.
 */
export function ClockWarning({ measure = measureOwnSite }: ClockWarningProps) {
  const [skew, setSkew] = useState<number | null>(null)

  useEffect(() => {
    let current = true
    void measure().then((value) => {
      // Only a real problem changes state: nothing to render (or wrap in act) otherwise
      if (current && value !== null && Math.abs(value) >= SKEW_LIMIT_MS) setSkew(value)
    })
    return () => {
      current = false
    }
  }, [measure])

  const off = skew === null ? 0 : Math.abs(skew)
  const minutes = Math.round(off / 60_000)
  const seconds = Math.round(off / 1000)

  // The live region stays in the page, so screen readers announce what appears in it
  return (
    <div role="status" className={styles.frame}>
      {skew !== null && (
        <p className={styles.warning}>
          {seconds < 90 ? (
            <Plural
              value={seconds}
              one="This phone’s clock is off by # second."
              other="This phone’s clock is off by # seconds."
            />
          ) : (
            <Plural
              value={minutes}
              one="This phone’s clock is off by # minute."
              other="This phone’s clock is off by # minutes."
            />
          )}{' '}
          <Trans>Codes won’t match: turn on automatic date and time in Settings.</Trans>
        </p>
      )}
    </div>
  )
}
