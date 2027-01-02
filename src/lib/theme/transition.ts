/** Where the new theme starts spreading from: the centre of the button that was pressed. */
export interface Origin {
  x: number
  y: number
}

const DURATION_MS = 500

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Runs `update` (which must paint the new theme synchronously) with the new theme spreading
 * as a circle from `origin`. Without View Transitions or with reduced motion: at once.
 * During the switch, colour transitions are off, so nothing fades a second time after the circle.
 */
export async function withThemeTransition(update: () => void, origin?: Origin): Promise<void> {
  const root = document.documentElement
  root.dataset.themeSwitching = ''
  try {
    // Older browsers lack it even though the types say otherwise
    if (!('startViewTransition' in document) || prefersReducedMotion()) {
      update()
      return
    }
    const transition = document.startViewTransition(update)
    await transition.ready
    const { x, y } = origin ?? { x: window.innerWidth / 2, y: 0 }
    // Far enough to cover the farthest corner of the screen
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )
    root.animate(
      {
        clipPath: [
          `circle(0px at ${String(x)}px ${String(y)}px)`,
          `circle(${String(radius)}px at ${String(x)}px ${String(y)}px)`,
        ],
      },
      {
        duration: DURATION_MS,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        pseudoElement: '::view-transition-new(root)',
      },
    )
    await transition.finished
  } catch {
    // A transition can be skipped (another one started): the theme is applied either way
  } finally {
    delete root.dataset.themeSwitching
  }
}

/** The centre of an element, as an origin for the circle. */
export function centerOf(element: Element): Origin {
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}
