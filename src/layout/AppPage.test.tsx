import { render, screen } from '../test/utils'
import { AppPage } from './AppPage'

describe('AppPage', () => {
  it('puts the way back above the title, named by its label alone', () => {
    render(<AppPage title="Your code" back={{ href: '#/app', label: 'Back to contacts' }} />)
    const back = screen.getByRole('link', { name: 'Back to contacts' })
    const title = screen.getByRole('heading', { level: 1, name: 'Your code' })
    expect(back).toHaveAttribute('href', '#/app')
    // Reading order: the link comes before the title
    expect(back.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('has no way back unless the screen asks for one', () => {
    render(<AppPage title="My contacts" />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
