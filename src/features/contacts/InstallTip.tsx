import { Trans, useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import styles from './Contacts.module.css'

/** Opened from the Home Screen? `display-mode` everywhere, `navigator.standalone` on older iOS. */
function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  )
}

/**
 * Asks to add the app to the Home Screen (threat model T26): Safari may clear a site's data
 * after 7 days without a visit, but not the data of a Home Screen app.
 */
export function InstallTip() {
  const { t } = useLingui()
  // Read once: installing happens outside the page, and the next open is a fresh start anyway
  const [installed] = useState(isInstalled)
  if (installed) return null
  return (
    <aside aria-label={t`Tip`} className={styles.tip}>
      <Trans>
        Add Hushbind to your Home Screen: it opens like an app, works without internet, and the
        browser won’t clear your contacts after a week without visits.
      </Trans>
    </aside>
  )
}
