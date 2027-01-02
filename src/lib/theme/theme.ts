/**
 * Light or dark. The first visit follows the device; once the person picks one, it is saved
 * and stays. public/theme-init.js applies the saved choice before the first paint (no flash).
 */
export type Theme = 'light' | 'dark'

/** Also read by public/theme-init.js: keep the two in step (a test checks). */
export const THEME_STORAGE_KEY = 'hushbind:theme'

/** The browser bar colour per theme: the same values as the theme-color tags in index.html. */
const BAR_COLORS: Record<Theme, string> = { dark: '#0B0F14', light: '#F6F8FA' }

const lightQuery = () => window.matchMedia('(prefers-color-scheme: light)')

export function systemTheme(): Theme {
  return lightQuery().matches ? 'light' : 'dark'
}

export function readSavedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    // Private mode: the device decides
    return null
  }
}

function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Not saved: still applied for this visit
  }
}

/** Puts the theme on the page: tokens.css reads data-theme, the browser bar takes its colour. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', BAR_COLORS[theme])
  }
}

// A tiny store, so the header button and the menu switch always agree
let current: Theme | null = null
const listeners = new Set<() => void>()

export function getTheme(): Theme {
  current ??= readSavedTheme() ?? systemTheme()
  return current
}

/** The person's choice: applied, saved, and every subscriber re-renders. */
export function setTheme(theme: Theme): void {
  current = theme
  applyTheme(theme)
  saveTheme(theme)
  for (const listener of listeners) listener()
}

/**
 * For useSyncExternalStore. Until the person picks a theme, the page follows the device
 * live, e.g. when the phone switches to dark mode in the evening.
 */
export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  const query = lightQuery()
  const onDeviceChange = () => {
    if (readSavedTheme()) return
    current = systemTheme()
    applyTheme(current)
    listener()
  }
  query.addEventListener('change', onDeviceChange)
  return () => {
    listeners.delete(listener)
    query.removeEventListener('change', onDeviceChange)
  }
}

/** At start-up: the theme on the page and the browser bar in step with the store. */
export function initTheme(): void {
  applyTheme(getTheme())
}

/** For tests: forget the cached theme. */
export function resetThemeForTests(): void {
  current = null
}
