/**
 * Reads the longest transition duration of an element.
 * @param {Element} element Element with CSS transitions.
 * @returns {number} Duration in milliseconds, or 0 when it has no transition.
 */
export function transitionDuration(element: Element): number {
  const style = getComputedStyle(element)
  const durations = style.transitionDuration.split(',').map((value) => Number.parseFloat(value))
  const delays = style.transitionDelay.split(',').map((value) => Number.parseFloat(value))
  const total = durations.map((duration, index) => (duration || 0) + (delays[index] || 0))
  return Math.max(0, ...total) * 1000
}

/**
 * Waits until the CSS transition of an element ends, with a timeout in case the `transitionend`
 * event never fires. Resolves at once when the element has no transition, for example when the
 * user prefers reduced motion.
 * @param {Element | null | undefined} element Element whose transition is running.
 * @returns {Promise<void>} Resolves when the transition ends.
 */
export function waitForTransition(element: Element | null | undefined): Promise<void> {
  if (!element) return Promise.resolve()
  const duration = transitionDuration(element)
  if (duration === 0) return Promise.resolve()

  return new Promise((resolve) => {
    /**
     * Stops listening and resolves.
     * @returns {void}
     */
    const done = (): void => {
      element.removeEventListener('transitionend', onEnd)
      clearTimeout(timer)
      resolve()
    }
    /**
     * Resolves when the element's own transition ends, ignoring its children's.
     * @param {Event} event Transition end event.
     * @returns {void}
     */
    const onEnd = (event: Event): void => {
      if (event.target === element) done()
    }
    element.addEventListener('transitionend', onEnd)
    const timer = setTimeout(done, duration + 50)
  })
}
