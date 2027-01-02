import { useLingui } from '@lingui/react/macro'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { changeLocale, LOCALE_NAMES, localesForMenu, type Locale } from '../../i18n/locale'
import styles from './LanguageMenu.module.css'

function Globe() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9" />
    </svg>
  )
}

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12l5 5 9-10" />
    </svg>
  )
}

/**
 * The header language menu (WAI-ARIA menu button): the current language on top, marked.
 * Arrows move, Enter or Space picks, Escape closes and focus goes back to the button.
 */
export function LanguageMenu() {
  const { t, i18n } = useLingui()
  const current = i18n.locale as Locale
  const [open, setOpen] = useState(false)
  // Which item gets focus when the menu opens: arrow down or a click → first, arrow up → last
  const [focusOnOpen, setFocusOnOpen] = useState<'first' | 'last'>('first')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const locales = localesForMenu(current)
  const currentName = LOCALE_NAMES[current]

  const items = () => [
    ...(listRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []),
  ]

  const openAt = (index: 'first' | 'last') => {
    setFocusOnOpen(index)
    setOpen(true)
  }

  const close = (focusButton: boolean) => {
    setOpen(false)
    if (focusButton) buttonRef.current?.focus()
  }

  const pick = (locale: Locale) => {
    close(true)
    if (locale !== current) void changeLocale(locale).catch(() => undefined)
  }

  // Right after the list is on the page, before any next key press
  useEffect(() => {
    if (!open) return
    const all = items()
    ;(focusOnOpen === 'first' ? all[0] : all.at(-1))?.focus()
  }, [open, focusOnOpen])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (!listRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const onButtonKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openAt('first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openAt('last')
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      close(true)
    }
  }

  const onMenuKey = (event: KeyboardEvent) => {
    const all = items()
    const index = all.indexOf(document.activeElement as HTMLElement)
    const focusAt = (next: number) => {
      event.preventDefault()
      all[(next + all.length) % all.length]?.focus()
    }
    if (event.key === 'ArrowDown') focusAt(index + 1)
    else if (event.key === 'ArrowUp') focusAt(index - 1)
    else if (event.key === 'Home') focusAt(0)
    else if (event.key === 'End') focusAt(all.length - 1)
    else if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'Tab') close(false)
  }

  return (
    <div className={styles.wrap}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        // The visible name is part of the accessible one: "click Українська" works by voice
        aria-label={t`Language: ${currentName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          if (open) close(false)
          else openAt('first')
        }}
        onKeyDown={onButtonKey}
      >
        <Globe />
        <span lang={current}>{currentName}</span>
        <svg
          className={styles.chevron}
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div
          ref={listRef}
          id={menuId}
          role="menu"
          // Focus lives on the items; -1 only so a click on the padding doesn't lose it
          tabIndex={-1}
          aria-label={t`Language`}
          className={styles.menu}
          onKeyDown={onMenuKey}
        >
          {locales.map((locale) => (
            <div
              key={locale}
              role="menuitemradio"
              aria-checked={locale === current}
              lang={locale}
              tabIndex={-1}
              className={styles.item}
              onClick={() => {
                pick(locale)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  pick(locale)
                }
              }}
            >
              {LOCALE_NAMES[locale]}
              {locale === current && <Check />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** The same choice in the phone menu: a plain radio group, the current language on top. */
export function LanguageChoice() {
  const { t, i18n } = useLingui()
  const current = i18n.locale as Locale
  return (
    <fieldset className={styles.choice}>
      <legend className={styles.legend}>{t`Language`}</legend>
      {localesForMenu(current).map((locale) => (
        <label key={locale} className={styles.option} lang={locale}>
          <input
            type="radio"
            name="language"
            className={styles.radio}
            checked={locale === current}
            onChange={() => {
              void changeLocale(locale).catch(() => undefined)
            }}
          />
          {LOCALE_NAMES[locale]}
          {locale === current && <Check />}
        </label>
      ))}
    </fieldset>
  )
}
