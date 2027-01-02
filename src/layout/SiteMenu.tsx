import { Trans, useLingui } from '@lingui/react/macro'
import { useEffect, useId, useRef, useState } from 'react'
import { LanguageChoice } from '../components/LanguageMenu'
import { ThemeSwitch } from '../components/ThemeToggle'
import styles from './SiteMenu.module.css'

/** Where the full header fits in every language: from here on the menu is not needed. */
const WIDE_QUERY = '(min-width: 1200px)'

/**
 * The menu for phones and tablets: the page sections, the language and the theme.
 * A disclosure, not a dialog: focus stays on the button, Tab goes on into the panel.
 * Closes on Escape (focus back on the button), on a section link, when focus leaves it,
 * and when the screen grows wide enough for the full header.
 */
export function SiteMenu() {
  const { t } = useLingui()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Node
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target))
        setOpen(false)
    }
    const wide = window.matchMedia(WIDE_QUERY)
    const onWide = () => {
      if (wide.matches) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocus)
    wide.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocus)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const close = () => {
    setOpen(false)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label={t`Menu`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen(!open)
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          aria-hidden="true"
        >
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div ref={panelRef} id={panelId} className={styles.panel}>
          {/* The same sections as the header menu on wide screens */}
          <nav aria-label={t`Main`} className={styles.sections}>
            <a href="#try" onClick={close}>
              <Trans>Try it</Trans>
            </a>
            <a href="#how" onClick={close}>
              <Trans>How it works</Trans>
            </a>
            <a href="#why" onClick={close}>
              <Trans>Why it works</Trans>
            </a>
            <a href="#privacy" onClick={close}>
              <Trans>Privacy</Trans>
            </a>
          </nav>
          <LanguageChoice />
          <ThemeSwitch />
        </div>
      )}
    </>
  )
}
