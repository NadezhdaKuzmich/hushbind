import { useEffect, useRef, useState } from 'react'

/**
 * True while at least `threshold` of the element is on screen.
 * Without IntersectionObserver (old browsers, jsdom) it stays true: a missing observer
 * must never stop something from working.
 */
export function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [threshold])

  return { ref, inView }
}
