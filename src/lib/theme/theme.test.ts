import themeInitScript from '../../../public/theme-init.js?raw'
import {
  getTheme,
  readSavedTheme,
  setTheme,
  subscribeTheme,
  systemTheme,
  THEME_STORAGE_KEY,
} from './theme'

/** matchMedia where the device is light, with a way to flip it later. */
function deviceTheme(initial: 'light' | 'dark') {
  let light = initial === 'light'
  const listeners = new Set<() => void>()
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        get matches() {
          return query.includes('light') ? light : false
        },
        media: query,
        addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
      }) as unknown as MediaQueryList,
  )
  return {
    switchTo(theme: 'light' | 'dark') {
      light = theme === 'light'
      for (const listener of listeners) listener()
    },
  }
}

describe('theme', () => {
  it('follows the device until the person picks one', () => {
    deviceTheme('light')
    expect(systemTheme()).toBe('light')
    expect(getTheme()).toBe('light')
  })

  it('saves the pick, puts it on the page and on the browser bar', () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="theme-color" content="#000">')
    setTheme('light')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#F6F8FA')
    document.querySelector('meta[name="theme-color"]')?.remove()
  })

  it('ignores anything else in storage', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'purple')
    expect(readSavedTheme()).toBeNull()
  })

  it('follows a device change only while nothing is picked', () => {
    const device = deviceTheme('dark')
    const listener = vi.fn()
    const unsubscribe = subscribeTheme(listener)
    device.switchTo('light')
    expect(getTheme()).toBe('light')
    expect(listener).toHaveBeenCalledTimes(1)

    setTheme('dark')
    device.switchTo('light')
    expect(getTheme()).toBe('dark')
    unsubscribe()
  })

  it('theme-init.js reads the same key (it runs before the app: see e2e/theme.spec.ts)', () => {
    expect(themeInitScript).toContain(`'${THEME_STORAGE_KEY}'`)
  })
})
