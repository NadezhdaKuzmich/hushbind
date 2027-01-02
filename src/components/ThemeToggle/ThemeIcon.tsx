import type { Theme } from '../../lib/theme'
import styles from './ThemeToggle.module.css'

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315]

/**
 * Sun or moon: the theme a press switches to. One turns into the other.
 * data-theme-icon keeps its animation on while the rest of the page switches instantly.
 */
export function ThemeIcon({ show, size = 20 }: { show: Theme; size?: number }) {
  return (
    <svg
      className={styles.icon}
      data-show={show}
      data-theme-icon=""
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className={styles.sun}>
        <circle cx="12" cy="12" r="4" />
        {RAYS.map((angle) => (
          <path key={angle} d="M12 2.5v2" transform={`rotate(${String(angle)} 12 12)`} />
        ))}
      </g>
      <path className={styles.moon} d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </svg>
  )
}
