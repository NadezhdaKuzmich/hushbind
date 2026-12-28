import userEvent from '@testing-library/user-event'
import { render, screen } from '../../test/utils'
import { RULES_SEEN_KEY, RulesIntro } from './RulesIntro'

const heading = () => screen.queryByRole('heading', { name: 'Three rules before your first call' })

describe('RulesIntro', () => {
  it('shows the rules until “Got it”, then a link that takes the focus', async () => {
    const { unmount } = render(<RulesIntro />)
    expect(heading()).toBeVisible()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    await userEvent.click(screen.getByRole('button', { name: 'Got it' }))
    const link = screen.getByRole('link', { name: 'The three rules' })
    expect(link).toHaveAttribute('href', '#/app/rules')
    expect(link).toHaveFocus()
    expect(localStorage.getItem(RULES_SEEN_KEY)).toBe('1')

    // Next visit: remembered, and nothing grabs the focus
    unmount()
    render(<RulesIntro />)
    expect(heading()).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'The three rules' })).not.toHaveFocus()
  })

  it('still shows the rules and closes them when storage is blocked', async () => {
    const blocked = () => {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    }
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    try {
      render(<RulesIntro />)
      expect(heading()).toBeVisible()
      await userEvent.click(screen.getByRole('button', { name: 'Got it' }))
      expect(screen.getByRole('link', { name: 'The three rules' })).toHaveFocus()
    } finally {
      getItem.mockRestore()
      setItem.mockRestore()
    }
  })
})
