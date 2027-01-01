import { act, fireEvent, render, screen } from '../../test/utils'
import userEvent from '@testing-library/user-event'
import { expectNoA11yViolations } from '../../test/axe'
import { setReducedMotion } from '../../test/setup'
import { Carousel, type Slide } from './Carousel'

const SLIDES: Slide[] = [
  { id: 'a', title: 'Pair', content: <p>Pair once</p> },
  { id: 'b', title: 'Call', content: <p>Get a call</p> },
  { id: 'c', title: 'Check', content: <p>Compare codes</p> },
]

const current = () => screen.getByRole('button', { current: true })
// The bar inside the current dot: its fill animation is the timer
const timer = () => current().querySelector('[data-timer]')
const barFills = () => {
  const bar = timer()
  if (!bar) throw new Error('The current slide has no timer')
  // jsdom has no CSS animations: React listens under the prefixed name there
  fireEvent(bar, new Event('webkitAnimationEnd', { bubbles: true }))
}

describe('Carousel', () => {
  it('moves with next/previous and wraps around', async () => {
    render(<Carousel slides={SLIDES} label="How it works" autoPlay={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Previous slide' }))
    expect(current()).toHaveAccessibleName('Slide 3: Check')
    await userEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(current()).toHaveAccessibleName('Slide 1: Pair')
  })

  it('jumps to a slide from its dot', async () => {
    render(<Carousel slides={SLIDES} label="How it works" autoPlay={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Slide 2: Call' }))
    expect(screen.getByRole('group', { name: '2 of 3: Call' })).not.toHaveAttribute(
      'aria-hidden',
      'true',
    )
  })

  it('moves on when the bar fills up, and can be stopped', () => {
    render(<Carousel slides={SLIDES} label="How it works" interval={1000} />)
    expect(timer()).toHaveAttribute('data-timer', 'running')
    act(barFills)
    expect(current()).toHaveAccessibleName('Slide 2: Call')

    act(() => {
      screen.getByRole('button', { name: 'Stop automatic slide show' }).click()
    })
    // Stopped: the bar freezes where it is instead of filling up or emptying
    expect(timer()).toHaveAttribute('data-timer', 'held')
    expect(screen.getByRole('button', { name: 'Start automatic slide show' })).toBeInTheDocument()
  })

  it('holds the bar while the pointer is over it, then goes on', async () => {
    render(<Carousel slides={SLIDES} label="How it works" />)
    const region = screen.getByRole('region', { name: 'How it works' })
    await userEvent.hover(region)
    expect(timer()).toHaveAttribute('data-timer', 'held')
    await userEvent.unhover(region)
    expect(timer()).toHaveAttribute('data-timer', 'running')
  })

  it('holds the bar while the carousel is off screen', () => {
    let report: (visible: boolean) => void = () => undefined
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          report = (visible) => {
            callback([{ isIntersecting: visible }])
          }
        }
        observe = vi.fn()
        disconnect = vi.fn()
      },
    )
    render(<Carousel slides={SLIDES} label="How it works" />)
    act(() => {
      report(false)
    })
    expect(timer()).toHaveAttribute('data-timer', 'held')
    act(() => {
      report(true)
    })
    expect(timer()).toHaveAttribute('data-timer', 'running')
  })

  it.each([
    ['an arrow', () => userEvent.click(screen.getByRole('button', { name: 'Next slide' }))],
    ['a bar', () => userEvent.click(screen.getByRole('button', { name: 'Slide 2: Call' }))],
    [
      'a swipe',
      () => {
        const viewport = screen.getByText('Pair once').closest('[aria-live]')
        if (!viewport) throw new Error('No viewport')
        fireEvent.pointerDown(viewport, { clientX: 200 })
        fireEvent.pointerUp(viewport, { clientX: 100 })
        return Promise.resolve()
      },
    ],
  ])('%s stops the slide show and lights the chosen bar in full', async (_way, move) => {
    render(<Carousel slides={SLIDES} label="How it works" />)
    await act(move)
    expect(current()).toHaveAccessibleName('Slide 2: Call')
    // No timer on it: the bar is simply full, the icon offers to start again
    expect(timer()).toBeNull()
    expect(screen.getByRole('button', { name: 'Start automatic slide show' })).toBeInTheDocument()
  })

  it('starts again from the chosen slide with a fresh bar', async () => {
    render(<Carousel slides={SLIDES} label="How it works" />)
    await userEvent.click(screen.getByRole('button', { name: 'Slide 3: Check' }))
    // The pointer stays on Start, over the carousel: it still runs at once
    await userEvent.click(screen.getByRole('button', { name: 'Start automatic slide show' }))
    expect(current()).toHaveAccessibleName('Slide 3: Check')
    expect(timer()).toHaveAttribute('data-timer', 'running')
    // Leaving and coming back holds it again
    await userEvent.unhover(screen.getByRole('region', { name: 'How it works' }))
    await userEvent.hover(screen.getByRole('region', { name: 'How it works' }))
    expect(timer()).toHaveAttribute('data-timer', 'held')
    // The timer is on the chosen bar only
    expect(
      screen
        .getAllByRole('button', { name: /^Slide/ })
        .filter((dot) => dot.querySelector('[data-timer]')),
    ).toEqual([current()])
  })

  it('never rotates with reduced motion', () => {
    setReducedMotion(true)
    render(<Carousel slides={SLIDES} label="How it works" interval={1000} />)
    // No timer at all: nothing fills up, nothing moves on by itself
    expect(timer()).toBeNull()
    expect(current()).toHaveAccessibleName('Slide 1: Pair')
    expect(screen.queryByRole('button', { name: /automatic slide show/ })).not.toBeInTheDocument()
  })

  it('makes hidden slides inert', () => {
    render(<Carousel slides={SLIDES} label="How it works" autoPlay={false} />)
    const hidden = screen.getByText('Get a call').closest('[aria-roledescription="slide"]')
    expect(hidden).toHaveAttribute('inert')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Carousel slides={SLIDES} label="How it works" autoPlay={false} />)
    await expectNoA11yViolations(container)
  })
})
