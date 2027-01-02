import userEvent from '@testing-library/user-event'
import { expectNoA11yViolations } from '../../test/axe'
import { render, screen } from '../../test/utils'
import { ThemeSwitch, ThemeToggle } from './ThemeToggle'

describe('ThemeToggle', () => {
  it('says what a press does, switches and remembers', async () => {
    // The test device is dark
    render(<ThemeToggle />)
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('hushbind:theme')).toBe('light')
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('agrees with the menu switch: one theme for both', async () => {
    render(
      <>
        <ThemeToggle />
        <ThemeSwitch />
      </>,
    )
    const darkSwitch = screen.getByRole('switch', { name: 'Dark theme' })
    expect(darkSwitch).toBeChecked()
    await userEvent.click(darkSwitch)
    expect(darkSwitch).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <ThemeToggle />
        <ThemeSwitch />
      </>,
    )
    await expectNoA11yViolations(container)
  })
})
