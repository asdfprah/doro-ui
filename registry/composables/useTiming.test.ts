import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, type Ref } from 'vue'
import { useDebounceFn, useDebouncedRef, useThrottleFn } from './useTiming'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/**
 * Runs a setup function inside a mounted component.
 * @template T
 * @param {() => T} setup Composable calls.
 * @returns {{ result: T, unmount: () => void }} Setup result and a way to unmount.
 */
function withSetup<T>(setup: () => T) {
  let result: T | undefined
  const wrapper = mount(
    defineComponent({
      /**
       * Calls the composables.
       * @returns {() => import('vue').VNode} Render function.
       */
      setup() {
        result = setup()
        return () => h('div')
      },
    }),
  )
  return { result: result as T, unmount: () => wrapper.unmount() }
}

describe('useDebounceFn', () => {
  it('cancels the pending call when the component unmounts', () => {
    const fn = vi.fn()
    const { result: debounced, unmount } = withSetup(() => useDebounceFn(fn, 100))
    debounced()
    unmount()
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
  })

  it('uses the current value of a reactive wait', async () => {
    const fn = vi.fn()
    const wait = ref(100)
    const { result: debounced } = withSetup(() => useDebounceFn(fn, wait))
    wait.value = 300
    await nextTick()
    debounced()
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('useThrottleFn', () => {
  it('limits the calls and cancels the trailing one on unmount', () => {
    const fn = vi.fn()
    const { result: throttled, unmount } = withSetup(() => useThrottleFn(fn, 100))
    throttled(1)
    throttled(2)
    expect(fn.mock.calls).toEqual([[1]])
    unmount()
    vi.advanceTimersByTime(200)
    expect(fn.mock.calls).toEqual([[1]])
  })
})

describe('useDebouncedRef', () => {
  it('takes the source value once it stops changing', async () => {
    const source = ref('')
    const { result: delayed } = withSetup(() => useDebouncedRef(source, 100)) as {
      result: Readonly<Ref<string>>
    }
    source.value = 'v'
    await nextTick()
    source.value = 'vue'
    await nextTick()
    vi.advanceTimersByTime(99)
    expect(delayed.value).toBe('')
    vi.advanceTimersByTime(1)
    expect(delayed.value).toBe('vue')
  })
})
