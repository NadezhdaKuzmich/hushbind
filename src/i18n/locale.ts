import { i18n, type Messages } from '@lingui/core'

/**
 * Locales with a translation catalog. Adding one: here, `locales` in lingui.config.ts and a
 * loader below.
 */
export const SUPPORTED_LOCALES = ['en', 'uk'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

function isSupported(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
}

/**
 * Picks the first supported locale from the user's preferences (ADR-9).
 * Order: saved choice → device languages → English. No IP lookups.
 */
export function detectLocale(saved: string | null, deviceLanguages: readonly string[]): Locale {
  const candidates = [saved, ...deviceLanguages]
  for (const candidate of candidates) {
    if (!candidate) continue
    const base = candidate.toLowerCase().split('-')[0] ?? ''
    if (isSupported(base)) return base
  }
  return DEFAULT_LOCALE
}

type CatalogLoader = () => Promise<{ messages: Messages }>

const catalogs: Record<Locale, CatalogLoader> = {
  en: () => import('./locales/en/messages.po'),
  // Its own chunk: English visitors never download it
  uk: () => import('./locales/uk/messages.po'),
}

/** Loads a compiled catalog and makes it active for the whole app. */
export async function activateLocale(
  locale: Locale,
  load: CatalogLoader = catalogs[locale],
): Promise<void> {
  const { messages } = await load()
  i18n.load(locale, messages)
  i18n.activate(locale)
  // Screen readers pick the voice from <html lang>
  document.documentElement.lang = locale
}

/**
 * The start-up version: if the catalog can't be downloaded (a flaky network on the first
 * visit), the app opens in English instead of staying a blank page.
 */
export async function activateLocaleOrDefault(
  locale: Locale,
  load: CatalogLoader = catalogs[locale],
): Promise<void> {
  try {
    await activateLocale(locale, load)
  } catch (error) {
    if (locale === DEFAULT_LOCALE) throw error
    await activateLocale(DEFAULT_LOCALE)
  }
}

export { i18n }
