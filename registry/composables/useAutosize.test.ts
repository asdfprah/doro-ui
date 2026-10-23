import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref, useTemplateRef } from 'vue'
import { useAutosize } from './useAutosize'

type SetupOptions = { enabled?: boolean; minRows?: number; maxRows?: number }

/**
 * Mounts a textarea with autosize; its computed style is mocked with a 20px line height and
 * 8px of vertical padding.
 * @param {SetupOptions} options Autosize options.
 * @returns {{ element: HTMLTextAreaElement, setContent: (height: number) => void, resize: () => void, enabled: import('vue').Ref<boolean> }} Textarea and helpers.
 */
function setup(options: SetupOptions) {
  const enabled = ref(options.enabled ?? true)
  let resize: (() => void) | undefined
  let contentHeight = 0
  const wrapper = mount(
    defineComponent({
      /**
       * Connects autosize to the rendered textarea.
       * @returns {() => import('vue').VNode} Render function.
       */
      setup() {
        const textarea = useTemplateRef<HTMLTextAreaElement>('textarea')
        resize = useAutosize(textarea, {
          enabled,
          minRows: options.minRows,
          maxRows: options.maxRows,
        })
        return () => h('textarea', { ref: 'textarea' })
      },
    }),
  )
  const element = wrapper.get('textarea').element as HTMLTextAreaElement
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    /**
     * Simulates the content height plus the padding.
     * @returns {number} Scroll height in pixels.
     */
    get: () => contentHeight + 8,
  })
  return {
    element,
    enabled,
    resize: () => resize?.(),
    /**
     * Sets the simulated content height and recalculates.
     * @param {number} height Content height in pixels.
     * @returns {void}
     */
    setContent: (height: number) => {
      contentHeight = height
      resize?.()
    },
  }
}

beforeEach(() => {
  vi.spyOn(window, 'getComputedStyle').mockReturnValue({
    fontSize: '16px',
    lineHeight: '20px',
    paddingTop: '4px',
    paddingBottom: '4px',
    borderTopWidth: '0px',
    borderBottomWidth: '0px',
  } as CSSStyleDeclaration)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useAutosize', () => {
  it('grows with the content', () => {
    const { element, setContent } = setup({ minRows: 1 })
    setContent(60)
    expect(element.style.height).toBe('68px')
    expect(element.style.overflowY).toBe('hidden')
  })

  it('keeps at least the minimum rows', () => {
    const { element, setContent } = setup({ minRows: 3 })
    setContent(20)
    expect(element.style.height).toBe('68px')
  })

  it('stops at the maximum rows and scrolls beyond it', () => {
    const { element, setContent } = setup({ minRows: 1, maxRows: 4 })
    setContent(200)
    expect(element.style.height).toBe('88px')
    expect(element.style.overflowY).toBe('auto')
  })

  it('removes the inline height when disabled', async () => {
    const { element, enabled, setContent } = setup({ minRows: 1 })
    setContent(60)
    enabled.value = false
    await Promise.resolve()
    expect(element.style.height).toBe('')
    expect(element.style.overflowY).toBe('')
  })
})
