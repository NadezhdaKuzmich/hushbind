import userEvent from '@testing-library/user-event'
import { expectNoA11yViolations } from '../test/axe'
import { render, screen } from '../test/utils'
import { SiteMenu } from './SiteMenu'

const menuButton = () => screen.getByRole('button', { name: 'Menu' })

describe('SiteMenu', () => {
  it('opens with the page sections and the theme', async () => {
    render(<SiteMenu />)
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(menuButton())
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true')
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(links).toEqual(['#try', '#how', '#why', '#privacy'])
    expect(screen.getByRole('switch', { name: 'Dark theme' })).toBeInTheDocument()
  })

  it('closes on Escape and gives focus back to its button', async () => {
    render(<SiteMenu />)
    await userEvent.click(menuButton())
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Try it' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('link', { name: 'Try it' })).not.toBeInTheDocument()
    expect(menuButton()).toHaveFocus()
  })

  it('closes when a section is picked', async () => {
    render(<SiteMenu />)
    await userEvent.click(menuButton())
    await userEvent.click(screen.getByRole('link', { name: 'Privacy' }))
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when focus leaves it', async () => {
    render(
      <>
        <SiteMenu />
        <button type="button">Elsewhere</button>
      </>,
    )
    await userEvent.click(menuButton())
    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  })

  it('has no accessibility violations when open', async () => {
    const { container } = render(<SiteMenu />)
    await userEvent.click(menuButton())
    await expectNoA11yViolations(container)
  })
})
