import { setReducedMotion } from '../../test/setup'
import { withThemeTransition } from './transition'

function fakeViewTransitions() {
  const animate = vi.fn()
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: (update: () => void) => {
      update()
      return { ready: Promise.resolve(), finished: Promise.resolve() }
    },
  })
  document.documentElement.animate = animate
  return animate
}

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition')
})

describe('withThemeTransition', () => {
  it('spreads the new theme as a circle from the button', async () => {
    const animate = fakeViewTransitions()
    const update = vi.fn()
    await withThemeTransition(update, { x: 100, y: 20 })
    expect(update).toHaveBeenCalledTimes(1)
    const [keyframes, options] = animate.mock.calls[0] as [
      { clipPath: string[] },
      KeyframeAnimationOptions,
    ]
    expect(keyframes.clipPath[0]).toBe('circle(0px at 100px 20px)')
    expect(options.pseudoElement).toBe('::view-transition-new(root)')
    // Colour transitions are back on once it is over
    expect(document.documentElement.dataset.themeSwitching).toBeUndefined()
  })

  it('switches at once with reduced motion', async () => {
    const animate = fakeViewTransitions()
    setReducedMotion(true)
    const update = vi.fn()
    await withThemeTransition(update, { x: 0, y: 0 })
    expect(update).toHaveBeenCalledTimes(1)
    expect(animate).not.toHaveBeenCalled()
  })

  it('switches at once where the browser has no View Transitions', async () => {
    const update = vi.fn()
    await withThemeTransition(update)
    expect(update).toHaveBeenCalledTimes(1)
  })
})
