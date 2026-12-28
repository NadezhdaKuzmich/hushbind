import { expectNoA11yViolations } from '../../test/axe'
import { render, screen } from '../../test/utils'
import { RulesPage } from './RulesPage'

describe('RulesPage', () => {
  it('lists the three rules with a way back', async () => {
    const { container } = render(<RulesPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'The three rules' })).toBeVisible()
    expect(document.title).toBe('The three rules · Hushbind')
    expect(
      screen.getAllByRole('listitem').map((item) => item.querySelector('strong')?.textContent),
    ).toEqual([
      'The caller proves.',
      'Your code only on a call you started.',
      'In doubt? Call back.',
    ])
    expect(screen.getByRole('link', { name: 'Back to contacts' })).toHaveAttribute('href', '#/app')
    await expectNoA11yViolations(container)
  })
})
