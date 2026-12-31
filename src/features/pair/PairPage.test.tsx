import { openDb, VaultStore } from '../../lib/store'
import { expectNoA11yViolations } from '../../test/axe'
import { render, screen } from '../../test/utils'
import type { PairMode } from '../../router'
import { createPairsStore, PairsProvider } from '../pairs'
import { PairPage } from './PairPage'

let dbCounter = 0
const openFreshVault = async () => VaultStore.open(await openDb(`pair-page-${String(++dbCounter)}`))

function renderPage(mode: PairMode) {
  return render(
    <PairsProvider store={createPairsStore(openFreshVault)}>
      <PairPage mode={mode} />
    </PairsProvider>,
  )
}

describe('PairPage', () => {
  it('offers three ways in, each at its own address', () => {
    renderPage('choose')
    expect(screen.getByRole('heading', { level: 1, name: 'Pair with someone' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start pairing' })).toHaveAttribute(
      'href',
      '#/app/pair/start',
    )
    expect(screen.getByRole('link', { name: 'Join pairing' })).toHaveAttribute(
      'href',
      '#/app/pair/join',
    )
    expect(screen.getByRole('link', { name: 'Try on this device' })).toHaveAttribute(
      'href',
      '#/app/pair/demo',
    )
    // From the choice, Back leads to the contacts
    expect(screen.getByRole('link', { name: 'Back to contacts' })).toHaveAttribute('href', '#/app')
  })

  it.each([
    ['start', 'Start pairing'],
    ['join', 'Join pairing'],
    ['demo', 'Try pairing'],
  ] as const)('%s: titled, and Back returns to the choice', (mode, title) => {
    renderPage(mode)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Other ways to pair' })).toHaveAttribute(
      'href',
      '#/app/pair',
    )
  })

  it('has no accessibility violations', async () => {
    const { container } = renderPage('choose')
    await expectNoA11yViolations(container)
  })
})
