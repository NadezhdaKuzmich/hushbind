import { act, renderAsync, screen } from './test/utils'
import { App } from './App'

// Stands in for a screen whose code fails, e.g. a chunk deleted by a new deploy
vi.mock('./features/check', () => ({
  CheckPage: () => {
    throw new Error('Failed to fetch dynamically imported module')
  },
}))

async function navigate(hash: string) {
  await act(async () => {
    const changed = new Promise((resolve) => {
      window.addEventListener('hashchange', resolve, { once: true })
    })
    window.location.hash = hash
    await changed
  })
}

describe('App crash screen', () => {
  beforeEach(() => {
    // React reports the caught error to console.error; expected here
    vi.mocked(console.error).mockImplementation(() => undefined)
  })

  it('shows a reload screen instead of a blank page, and clears on another screen', async () => {
    window.history.replaceState(null, '', '/#/app/c/abc/check')
    await renderAsync(<App />)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Something went wrong' }),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
    // Header and footer survive: only the screen is replaced
    expect(screen.getByRole('banner')).toBeInTheDocument()

    await navigate('#/app')
    expect(await screen.findByRole('heading', { level: 1, name: 'My contacts' })).toBeVisible()
  })
})
