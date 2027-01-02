import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import {
  getTheme,
  setTheme,
  subscribeTheme,
  withThemeTransition,
  type Origin,
  type Theme,
} from '../lib/theme'

/** The current theme and a switch to the other one, spreading from `origin`. */
export function useTheme(): { theme: Theme; toggle: (origin?: Origin) => void } {
  const theme = useSyncExternalStore(subscribeTheme, getTheme)
  const toggle = (origin?: Origin) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    // flushSync: the new picture must be ready when the browser takes its snapshot
    void withThemeTransition(() => {
      flushSync(() => {
        setTheme(next)
      })
    }, origin)
  }
  return { theme, toggle }
}
