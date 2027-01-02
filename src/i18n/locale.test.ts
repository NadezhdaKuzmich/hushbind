import { activateLocaleOrDefault, detectLocale, i18n, localesForMenu } from './locale'

describe('detectLocale', () => {
  it('prefers the saved choice', () => {
    expect(detectLocale('en', ['uk-UA'])).toBe('en')
  })

  it('matches a device language by its base tag', () => {
    expect(detectLocale(null, ['en-GB', 'pl-PL'])).toBe('en')
    expect(detectLocale(null, ['uk-UA', 'en-US'])).toBe('uk')
  })

  it('takes the first supported language in the device order', () => {
    expect(detectLocale(null, ['pl-PL', 'uk', 'en'])).toBe('uk')
    expect(detectLocale(null, ['en-US', 'uk-UA'])).toBe('en')
  })

  it('skips unsupported languages', () => {
    expect(detectLocale('xx', ['pl-PL', 'en-US'])).toBe('en')
  })

  it('falls back to English', () => {
    expect(detectLocale(null, ['pl-PL', 'de-DE'])).toBe('en')
  })
})

describe('activateLocaleOrDefault', () => {
  it('opens in English when the Ukrainian catalog fails to download', async () => {
    await activateLocaleOrDefault('uk', () => Promise.reject(new TypeError('Failed to fetch')))
    expect(i18n.locale).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('still fails when even English is missing: nothing to fall back to', async () => {
    await expect(
      activateLocaleOrDefault('en', () => Promise.reject(new TypeError('Failed to fetch'))),
    ).rejects.toThrow('Failed to fetch')
  })
})

describe('localesForMenu', () => {
  it('puts the current language on top and keeps the others in order', () => {
    expect(localesForMenu('en')).toEqual(['en', 'uk'])
    expect(localesForMenu('uk')).toEqual(['uk', 'en'])
  })
})
