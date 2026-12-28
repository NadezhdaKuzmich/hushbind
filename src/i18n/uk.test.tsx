import { i18n } from '@lingui/core'
import { Plural } from '@lingui/react/macro'
import { cleanup, render, screen } from '../test/utils'
import { activateLocale } from './locale'

// The same message as on the landing and "Your code". The id is made from the message,
// variable name included: `{secondsLeft, plural, …}`, so the variable must match too
function Countdown({ secondsLeft }: { secondsLeft: number }) {
  return (
    <p>
      <Plural value={secondsLeft} one="Changes in # second" other="Changes in # seconds" />
    </p>
  )
}

describe('Ukrainian catalog', () => {
  afterEach(() => {
    // Unmount first: switching the language under a mounted provider updates it outside act
    cleanup()
    // Back to the source messages for the next test
    i18n.activate('en')
    document.documentElement.lang = 'en'
  })

  // Four forms, chosen by Intl.PluralRules('uk'): 11 and 21 are where translations slip
  it.each([
    [1, 'Зміниться через 1 секунду'],
    [3, 'Зміниться через 3 секунди'],
    [5, 'Зміниться через 5 секунд'],
    [11, 'Зміниться через 11 секунд'],
    [21, 'Зміниться через 21 секунду'],
    [24, 'Зміниться через 24 секунди'],
  ])('%i → “%s”', async (seconds, text) => {
    await activateLocale('uk')
    render(<Countdown secondsLeft={seconds} />)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('sets <html lang> so screen readers use a Ukrainian voice', async () => {
    await activateLocale('uk')
    expect(document.documentElement.lang).toBe('uk')
  })

  it('has every message the English catalog has, none of them empty', async () => {
    const { messages: en } = await import('./locales/en/messages.po')
    const { messages: uk } = await import('./locales/uk/messages.po')
    expect(Object.keys(uk).sort()).toEqual(Object.keys(en).sort())
    for (const [id, message] of Object.entries(uk)) expect(message, id).toBeTruthy()
  })
})
