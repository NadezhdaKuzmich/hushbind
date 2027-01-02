import { Trans, useLingui } from '@lingui/react/macro'
import type { MouseEvent } from 'react'
import { ButtonLink } from '../components/Button'
import { Icon } from '../components/Icon'
import { LanguageMenu } from '../components/LanguageMenu'
import { ThemeToggle } from '../components/ThemeToggle'
import { APP_NAME } from '../config'
import { MAIN_ID, toHref, type Route } from '../router'
import styles from './SiteHeader.module.css'
import { SiteMenu } from './SiteMenu'

/**
 * Moves focus to `<main>` without touching the URL.
 * A plain `#main` link would change the hash, and with hash routing that is a navigation.
 */
function skipToContent(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  document.getElementById(MAIN_ID)?.focus()
}

export interface SiteHeaderProps {
  /** The screen on show: inside the app the button is the way home to the contacts. */
  route: Route
}

/**
 * Top bar: skip link, logo, in-page navigation, language, theme, link into the app.
 * Where the full row doesn't fit (below 1200px), sections, language and theme move into the menu.
 * The skip link is the first focusable element so keyboard users can jump past the nav.
 */
export function SiteHeader({ route }: SiteHeaderProps) {
  const { t } = useLingui()
  const inApp = route.name !== 'landing' && route.name !== 'notFound'
  return (
    <header className={styles.header}>
      <a href={`#${MAIN_ID}`} className={styles.skip} onClick={skipToContent}>
        <Trans>Skip to content</Trans>
      </a>
      <div className={styles.inner}>
        <a href="#top" className={styles.logo}>
          <Icon name="shield" size={26} />
          <span className={styles.logoText}>{APP_NAME}</span>
        </a>
        {/* Same order as the sections on the page */}
        <nav aria-label={t`Main`} className={styles.nav}>
          <a href="#try">
            <Trans>Try it</Trans>
          </a>
          <a href="#how">
            <Trans>How it works</Trans>
          </a>
          <a href="#why">
            <Trans>Why it works</Trans>
          </a>
          <a href="#privacy">
            <Trans>Privacy</Trans>
          </a>
        </nav>
        <div className={styles.tools}>
          <LanguageMenu />
          <ThemeToggle />
        </div>
        {/* The app is one click away from every page; inside it, this is the way home */}
        <ButtonLink
          href={toHref({ name: 'contacts' })}
          variant="secondary"
          className={styles.cta}
          aria-current={route.name === 'contacts' ? 'page' : undefined}
        >
          {inApp ? <Trans>My contacts</Trans> : <Trans>Open the app</Trans>}
        </ButtonLink>
        <SiteMenu />
      </div>
    </header>
  )
}
