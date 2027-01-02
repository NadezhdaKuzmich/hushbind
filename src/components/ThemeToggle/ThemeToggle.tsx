import { useLingui } from '@lingui/react/macro'
import { useTheme } from '../../hooks/useTheme'
import { centerOf } from '../../lib/theme'
import { ThemeIcon } from './ThemeIcon'
import styles from './ThemeToggle.module.css'

/** Icon button for the header: the label says what a press does. */
export function ThemeToggle() {
  const { t } = useLingui()
  const { theme, toggle } = useTheme()
  const label = theme === 'dark' ? t`Switch to light theme` : t`Switch to dark theme`
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={label}
      title={label}
      onClick={(event) => {
        toggle(centerOf(event.currentTarget))
      }}
    >
      <ThemeIcon show={theme === 'dark' ? 'light' : 'dark'} />
    </button>
  )
}

/** The same choice as a labelled switch, for the phone menu. */
export function ThemeSwitch() {
  const { t } = useLingui()
  const { theme, toggle } = useTheme()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === 'dark'}
      className={styles.switchRow}
      onClick={(event) => {
        toggle(centerOf(event.currentTarget))
      }}
    >
      <ThemeIcon show="dark" />
      <span>{t`Dark theme`}</span>
      <span className={styles.track} aria-hidden="true" />
    </button>
  )
}
