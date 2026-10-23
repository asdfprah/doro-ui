import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounce, throttle } from './timing'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('debounce', () => {
  it('runs once with the latest arguments after the calls stop', () => {
    const fn = vi.fn((value: string) => value.toUpperCase())
    const debounced = debounce(fn, 100)
    debounced('a')
    vi.advanceTimersByTime(50)
    debounced('ab')
    vi.advanceTimersByTime(99)
    expect(fn).not.toHaveBeenCalled()
    expect(debounced.pending()).toBe(true)
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenLastCalledWith('ab')
    expect(debounced.pending()).toBe(false)
    expect(debounced('abc')).toBe('AB')
  })

  it('runs at the start of a burst with leading, and not at the end without trailing', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100, { leading: true, trailing: false })
    debounced(1)
    debounced(2)
    debounced(3)
    vi.advanceTimersByTime(200)
    expect(fn.mock.calls).toEqual([[1]])
  })

  it('runs at both edges with leading and trailing', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100, { leading: true })
    debounced(1)
    debounced(2)
    vi.advanceTimersByTime(100)
    expect(fn.mock.calls).toEqual([[1], [2]])
  })

  it('still runs every maxWait during an endless burst', () => {
    const fn = vi.fn()
    const debounced = debounce(fn, 100, { maxWait: 250 })
    for (let elapsed = 0; elapsed < 600; elapsed += 50) {
      debounced(elapsed)
      vi.advanceTimersByTime(50)
    }
    expect(fn.mock.calls.length).toBe(2)
  })

  it('cancels and flushes the pending call', () => {
    const fn = vi.fn((value: number) => value * 2)
    const debounced = debounce(fn, 100)
    debounced(1)
    debounced.cancel()
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
    debounced(4)
    expect(debounced.flush()).toBe(8)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(debounced.flush()).toBe(8)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('throttle', () => {
  it('runs at most once per interval, at the start and with the latest arguments at the end', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 100)
    throttled(1)
    throttled(2)
    throttled(3)
    expect(fn.mock.calls).toEqual([[1]])
    vi.advanceTimersByTime(100)
    expect(fn.mock.calls).toEqual([[1], [3]])
  })

  it('keeps running during a long burst', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 100)
    for (let elapsed = 0; elapsed < 500; elapsed += 20) {
      throttled(elapsed)
      vi.advanceTimersByTime(20)
    }
    expect(fn.mock.calls.length).toBeGreaterThanOrEqual(5)
  })

  it('can skip the leading or trailing call', () => {
    const noLeading = vi.fn()
    const trailingOnly = throttle(noLeading, 100, { leading: false })
    trailingOnly(1)
    trailingOnly(2)
    expect(noLeading).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(noLeading.mock.calls).toEqual([[2]])

    const noTrailing = vi.fn()
    const leadingOnly = throttle(noTrailing, 100, { trailing: false })
    leadingOnly(1)
    leadingOnly(2)
    vi.advanceTimersByTime(100)
    expect(noTrailing.mock.calls).toEqual([[1]])
  })
})
