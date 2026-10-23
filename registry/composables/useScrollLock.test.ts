import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref, type Ref } from 'vue'
import { lockScroll, useScrollLock } from './useScrollLock'

const root = document.documentElement

afterEach(() => {
  root.removeAttribute('style')
})

describe('lockScroll', () => {
  it('hides the page overflow until every lock is released', () => {
    root.style.overflow = 'auto'
    const first = lockScroll()
    const second = lockScroll()
    expect(root.style.overflow).toBe('hidden')
    first()
    first()
    expect(root.style.overflow).toBe('hidden')
    second()
    expect(root.style.overflow).toBe('auto')
  })
})

describe('useScrollLock', () => {
  /**
   * Mounts a component that locks the scroll while a ref is true.
   * @param {Ref<boolean>} active Lock condition.
   * @returns {import('@vue/test-utils').VueWrapper} Mounted component.
   */
  function mountLock(active: Ref<boolean>) {
    return mount(
      defineComponent({
        /**
         * Applies the lock.
         * @returns {() => import('vue').VNode} Render function.
         */
        setup() {
          useScrollLock(active)
          return () => h('div')
        },
      }),
    )
  }

  it('locks while the condition is true and releases on unmount', async () => {
    const active = ref(true)
    const wrapper = mountLock(active)
    expect(root.style.overflow).toBe('hidden')
    active.value = false
    await wrapper.vm.$nextTick()
    expect(root.style.overflow).toBe('')
    active.value = true
    await wrapper.vm.$nextTick()
    expect(root.style.overflow).toBe('hidden')
    wrapper.unmount()
    expect(root.style.overflow).toBe('')
  })
})
