import { afterEach, describe, expect, it, vi } from 'vitest'
import { transitionDuration, waitForTransition } from './transition'

/**
 * Mocks the computed transition of every element.
 * @param {string} duration Value of `transition-duration`.
 * @param {string} [delay] Value of `transition-delay`.
 * @returns {void}
 */
function mockTransition(duration: string, delay = '0s'): void {
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({
    transitionDuration: duration,
    transitionDelay: delay,
  } as CSSStyleDeclaration)
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('transitionDuration', () => {
  it('returns the longest duration plus delay in milliseconds', () => {
    mockTransition('0.2s, 0.15s', '0s, 0.1s')
    expect(transitionDuration(document.createElement('div'))).toBe(250)
  })

  it('returns 0 without transitions', () => {
    mockTransition('')
    expect(transitionDuration(document.createElement('div'))).toBe(0)
  })
})

describe('waitForTransition', () => {
  it('resolves at once without an element or a transition', async () => {
    mockTransition('0s')
    await expect(waitForTransition(null)).resolves.toBeUndefined()
    await expect(waitForTransition(document.createElement('div'))).resolves.toBeUndefined()
  })

  it('resolves when the element transition ends, ignoring its children', async () => {
    mockTransition('0.2s')
    const element = document.createElement('div')
    const child = document.createElement('span')
    element.append(child)
    let done = false
    const waiting = waitForTransition(element).then(() => {
      done = true
    })
    child.dispatchEvent(new Event('transitionend', { bubbles: true }))
    await Promise.resolve()
    expect(done).toBe(false)
    element.dispatchEvent(new Event('transitionend'))
    await waiting
    expect(done).toBe(true)
  })

  it('resolves after a timeout when transitionend never fires', async () => {
    vi.useFakeTimers()
    mockTransition('0.2s')
    const waiting = waitForTransition(document.createElement('div'))
    vi.advanceTimersByTime(250)
    await expect(waiting).resolves.toBeUndefined()
  })
})
