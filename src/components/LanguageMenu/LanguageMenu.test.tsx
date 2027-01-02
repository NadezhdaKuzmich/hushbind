import { cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { activateLocale, i18n } from '../../i18n/locale'
import { expectNoA11yViolations } from '../../test/axe'
import { render, screen, waitFor } from '../../test/utils'
import { LanguageChoice, LanguageMenu } from './LanguageMenu'

// The language is global: every test starts and ends in English
afterEach(async () => {
  cleanup()
  await activateLocale('en')
})

const languageButton = () => screen.getByRole('button', { name: /^(Language|Мова): / })

describe('LanguageMenu', () => {
  it('opens with the current language on top, checked, and focus on it', async () => {
    render(<LanguageMenu />)
    await userEvent.click(screen.getByRole('button', { name: 'Language: English' }))
    const items = await screen.findAllByRole('menuitemradio')
    expect(items.map((item) => item.textContent)).toEqual(['English', 'Українська'])
    expect(items[0]).toHaveAttribute('aria-checked', 'true')
    await waitFor(() => {
      expect(items[0]).toHaveFocus()
    })
  })

  it('switches the language from the keyboard, remembers it, gives focus back', async () => {
    render(<LanguageMenu />)
    languageButton().focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => {
      expect(screen.getByRole('menuitemradio', { name: 'English' })).toHaveFocus()
    })
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => {
      expect(i18n.locale).toBe('uk')
    })
    expect(document.documentElement.lang).toBe('uk')
    expect(localStorage.getItem('hushbind:locale')).toBe('uk')
    expect(await screen.findByRole('button', { name: 'Мова: Українська' })).toHaveFocus()
  })

  it('closes on Escape and on a click elsewhere', async () => {
    render(
      <>
        <LanguageMenu />
        <p>Elsewhere</p>
      </>,
    )
    await userEvent.click(languageButton())
    await screen.findByRole('menu')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(languageButton()).toHaveFocus()

    await userEvent.click(languageButton())
    await screen.findByRole('menu')
    await userEvent.click(screen.getByText('Elsewhere'))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('has no accessibility violations when open', async () => {
    const { container } = render(<LanguageMenu />)
    await userEvent.click(languageButton())
    await screen.findByRole('menu')
    await expectNoA11yViolations(container)
  })
})

describe('LanguageChoice', () => {
  it('is a radio group with the current language on top', async () => {
    render(<LanguageChoice />)
    const group = screen.getByRole('group', { name: 'Language' })
    const radios = screen.getAllByRole('radio')
    expect(group).toContainElement(radios[0] ?? null)
    expect(radios.map((radio) => radio.closest('label')?.textContent)).toEqual([
      'English',
      'Українська',
    ])
    await userEvent.click(screen.getByText('Українська'))
    await waitFor(() => {
      expect(i18n.locale).toBe('uk')
    })
    // Re-sorted: the new language is on top now, checked
    expect(await screen.findByRole('group', { name: 'Мова' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')[0]).toBeChecked()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<LanguageChoice />)
    await expectNoA11yViolations(container)
  })
})
