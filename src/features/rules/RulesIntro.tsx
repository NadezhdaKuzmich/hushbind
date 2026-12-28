import { Trans } from '@lingui/react/macro'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { toHref } from '../../router'
import { Rules } from './Rules'
import styles from './Rules.module.css'
import { useSeenFlag } from './useSeenFlag'

export const RULES_SEEN_KEY = 'hushbind:rules-seen'

/**
 * First visit: the rules above the contacts, impossible to miss but not in the way
 * (a dialog on first launch gets closed unread). After "Got it": a link to the rules screen.
 */
export function RulesIntro() {
  const [seen, markSeen] = useSeenFlag(RULES_SEEN_KEY)
  const [dismissed, setDismissed] = useState(false)
  const link = useRef<HTMLAnchorElement>(null)
  const headingId = useId()

  // The button that had focus is gone: hand focus to the link that replaced it
  useLayoutEffect(() => {
    if (dismissed) link.current?.focus()
  }, [dismissed])

  if (seen) {
    return (
      <a ref={link} href={toHref({ name: 'rules' })} className={styles.link}>
        <Trans>The three rules</Trans>
      </a>
    )
  }

  return (
    <section aria-labelledby={headingId} className={styles.intro}>
      <h2 id={headingId} className={styles.introTitle}>
        <Trans>Three rules before your first call</Trans>
      </h2>
      <Rules />
      <Button
        onClick={() => {
          markSeen()
          setDismissed(true)
        }}
      >
        <Trans>Got it</Trans>
      </Button>
    </section>
  )
}
