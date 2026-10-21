import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import type { PopoverTriggerProps } from './types'
import Popover from './Popover.vue'

const wrappers: VueWrapper[] = []

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
  vi.useRealTimers()
})

/**
 * Mounts a popover whose trigger is a button, with two buttons inside the panel and a button
 * after the trigger, keeping `open` in sync like `v-model:open`.
 * @param {Record<string, unknown>} [props] Popover props.
 * @returns {VueWrapper} Mounted popover.
 */
function mountPopover(props: Record<string, unknown> = {}) {
  const wrapper: VueWrapper = mount(
    defineComponent({
      /**
       * Renders the trigger, the popover and an element after it.
       * @returns {() => import('vue').VNode[]} Render function.
       */
      setup() {
        const open = ref(false)
        return () => [
          h(
            Popover,
            {
              ...props,
              open: open.value,
              /**
               * Applies the new open state, as `v-model:open` would.
               * @param {boolean} value New state.
               * @returns {void}
               */
              'onUpdate:open': (value: boolean) => {
                open.value = value
              },
            },
            {
              /**
               * Renders the trigger button.
               * @param {{ props: PopoverTriggerProps }} scope Trigger props.
               * @returns {import('vue').VNode} Trigger.
               */
              trigger: ({ props: triggerProps }: { props: PopoverTriggerProps }) =>
                h('button', { ...triggerProps, id: 'trigger' }, 'Abrir'),
              /**
               * Renders the panel content.
               * @param {{ close: () => void }} scope Close action.
               * @returns {import('vue').VNode[]} Content.
               */
              default: ({ close }: { close: () => void }) => [
                h('button', { id: 'first' }, 'Uno'),
                h('button', { id: 'last', onClick: close }, 'Cerrar'),
              ],
            },
          ),
          h('button', { id: 'after' }, 'Después'),
        ]
      },
    }),
    { attachTo: document.body },
  )
  wrappers.push(wrapper)
  return wrapper
}

/**
 * Finds an element by id.
 * @param {string} id Element id.
 * @returns {HTMLElement | null} The element.
 */
function byId(id: string): HTMLElement | null {
  return document.getElementById(id)
}

/**
 * Finds the popover panel.
 * @returns {HTMLElement | null} The panel, or null when it is not rendered.
 */
function panel(): HTMLElement | null {
  return document.querySelector('[data-state]')
}

describe('Popover', () => {
  it('binds the trigger props on the consumer element without adding a wrapper', () => {
    mountPopover()
    const trigger = byId('trigger')
    expect(trigger?.parentElement).toBe(document.body.firstElementChild)
    expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog')
    expect(trigger?.getAttribute('aria-expanded')).toBe('false')
    expect(panel()).toBeNull()
  })

  it('opens next to the trigger on click and moves the focus inside', async () => {
    mountPopover({ 'aria-label': 'Detalles', class: 'w-64' })
    byId('trigger')?.click()
    await flushPromises()
    const element = panel()
    expect(element?.getAttribute('role')).toBe('dialog')
    expect(element?.getAttribute('aria-label')).toBe('Detalles')
    expect(element?.dataset.state).toBe('open')
    expect(element?.style.position).toBe('fixed')
    expect(element?.classList).toContain('w-64')
    expect(byId('trigger')?.getAttribute('aria-expanded')).toBe('true')
    expect(byId('trigger')?.getAttribute('aria-controls')).toBe(element?.id)
    expect(document.activeElement?.id).toBe('first')
  })

  it('closes when the trigger is clicked again', async () => {
    mountPopover()
    byId('trigger')?.click()
    await flushPromises()
    byId('trigger')?.click()
    await flushPromises()
    expect(panel()).toBeNull()
  })

  it('closes with Escape and returns the focus to the trigger', async () => {
    mountPopover()
    byId('trigger')?.click()
    await flushPromises()
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    )
    await flushPromises()
    expect(panel()).toBeNull()
    expect(document.activeElement?.id).toBe('trigger')
  })

  it('closes on pointer down outside, but not inside the panel', async () => {
    mountPopover()
    byId('trigger')?.click()
    await flushPromises()
    byId('first')?.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(panel()).not.toBeNull()
    byId('after')?.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(panel()).toBeNull()
  })

  it('keeps the page Tab order: Tab from the last element continues after the trigger', async () => {
    mountPopover()
    byId('trigger')?.click()
    await flushPromises()
    byId('last')?.focus()
    byId('last')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
    )
    await flushPromises()
    expect(panel()).toBeNull()
    expect(document.activeElement?.id).toBe('after')
  })

  it('returns to the trigger with Shift+Tab from the first element', async () => {
    mountPopover()
    byId('trigger')?.click()
    await flushPromises()
    byId('first')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }),
    )
    await flushPromises()
    expect(document.activeElement?.id).toBe('trigger')
  })

  it('closes from its content and returns the focus to the trigger', async () => {
    mountPopover()
    byId('trigger')?.click()
    await flushPromises()
    byId('last')?.click()
    await flushPromises()
    expect(panel()).toBeNull()
    expect(document.activeElement?.id).toBe('trigger')
  })

  it('gives the panel the trigger width when asked', async () => {
    mountPopover({ matchTriggerWidth: true })
    vi.spyOn(byId('trigger') as HTMLElement, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(10, 10, 240, 32),
    )
    byId('trigger')?.click()
    await flushPromises()
    expect(panel()?.style.width).toBe('240px')
  })

  describe('contextmenu trigger', () => {
    it('opens at the pointer on right click, replacing the native menu', async () => {
      mountPopover({ trigger: 'contextmenu', initialFocus: false })
      const trigger = byId('trigger') as HTMLElement
      expect(trigger.getAttribute('aria-haspopup')).toBeNull()
      const event = new MouseEvent('contextmenu', {
        button: 2,
        clientX: 120,
        clientY: 80,
        bubbles: true,
        cancelable: true,
      })
      trigger.dispatchEvent(event)
      await flushPromises()
      expect(event.defaultPrevented).toBe(true)
      expect(panel()?.style.left).toBe('120px')
      expect(panel()?.style.top).toBe('84px')
    })

    it('opens next to the element with the context menu key', async () => {
      mountPopover({ trigger: 'contextmenu' })
      const trigger = byId('trigger') as HTMLElement
      vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(40, 40, 100, 30))
      trigger.dispatchEvent(
        new MouseEvent('contextmenu', { button: 0, bubbles: true, cancelable: true }),
      )
      await flushPromises()
      expect(panel()?.style.left).toBe('40px')
      expect(panel()?.style.top).toBe('74px')
    })

    it('opens with a long press and cancels it when the finger moves', async () => {
      vi.useFakeTimers()
      mountPopover({ trigger: 'contextmenu', initialFocus: false })
      const trigger = byId('trigger') as HTMLElement

      /**
       * Dispatches a touch event with one touch at a point.
       * @param {string} type Event type.
       * @param {number} x Horizontal coordinate.
       * @param {number} y Vertical coordinate.
       * @returns {void}
       */
      const touch = (type: string, x: number, y: number): void => {
        trigger.dispatchEvent(
          Object.assign(new Event(type, { bubbles: true }), {
            touches: [{ clientX: x, clientY: y }],
          }),
        )
      }

      touch('touchstart', 50, 50)
      touch('touchmove', 80, 50)
      vi.advanceTimersByTime(600)
      await flushPromises()
      expect(panel()).toBeNull()

      touch('touchstart', 50, 50)
      vi.advanceTimersByTime(600)
      vi.useRealTimers()
      await flushPromises()
      expect(panel()?.style.left).toBe('50px')
    })
  })
})
