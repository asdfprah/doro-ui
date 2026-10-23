import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { BottomSheet } from './index'
import BottomSheetBody from './BottomSheetBody.vue'
import BottomSheetFooter from './BottomSheetFooter.vue'
import BottomSheetHeader from './BottomSheetHeader.vue'
import BottomSheetRoot from './BottomSheet.vue'

const wrappers: VueWrapper[] = []

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(0)
})

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.removeAttribute('style')
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/**
 * Mounts an open bottom sheet keeping `open` in sync like `v-model:open`.
 * @param {Record<string, unknown>} [props] BottomSheet props.
 * @returns {VueWrapper} Mounted sheet.
 */
function mountSheet(props: Record<string, unknown> = {}) {
  const wrapper: VueWrapper = mount(BottomSheetRoot, {
    attachTo: document.body,
    props: {
      open: true,
      /**
       * Applies the new open state, as `v-model:open` would.
       * @param {boolean} value New state.
       * @returns {Promise<void>} Resolves when the prop is updated.
       */
      'onUpdate:open': (value: boolean) => wrapper.setProps({ open: value }),
      ...props,
    },
    slots: {
      /**
       * Renders the sheet sections.
       * @returns {import('vue').VNode[]} Sections.
       */
      default: () => [
        h(BottomSheetHeader, () => 'Compartir'),
        h(BottomSheetBody, () => h('p', { class: 'content' }, 'Contenido')),
        h(BottomSheetFooter, () => 'Acciones'),
      ],
    },
  })
  wrappers.push(wrapper)
  return wrapper
}

/**
 * Finds the rendered dialog and gives it a measurable height.
 * @returns {HTMLDialogElement} The dialog.
 */
function sheet(): HTMLDialogElement {
  const element = document.querySelector('dialog') as HTMLDialogElement
  Object.defineProperty(element, 'offsetHeight', { configurable: true, value: 400 })
  return element
}

/**
 * Drags from an element by a vertical distance over a duration.
 * @param {Element} from Element where the drag starts.
 * @param {number} distance Pixels moved down.
 * @param {number} duration Milliseconds the drag takes.
 * @returns {Promise<void>} Resolves after the drag is handled.
 */
async function drag(from: Element, distance: number, duration: number): Promise<void> {
  const element = sheet()
  from.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, clientY: 100, button: 0, pointerId: 1 }),
  )
  vi.setSystemTime(Date.now() + duration)
  element.dispatchEvent(new PointerEvent('pointermove', { clientY: 100 + distance, pointerId: 1 }))
  await flushPromises()
  element.dispatchEvent(new PointerEvent('pointerup', { clientY: 100 + distance, pointerId: 1 }))
  await flushPromises()
}

describe('BottomSheet', () => {
  it('opens as a modal from the bottom with a drag handle, named by its header', async () => {
    mountSheet()
    await flushPromises()
    const element = sheet()
    expect(element.open).toBe(true)
    expect(element.className).toContain('bottom-0')
    expect(element.querySelector('[data-sheet-drag][aria-hidden="true"]')).not.toBeNull()
    expect(element.getAttribute('aria-labelledby')).toBe(element.querySelector('header > div')?.id)
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('follows the pointer while dragging', async () => {
    mountSheet()
    await flushPromises()
    const element = sheet()
    element
      .querySelector('[data-sheet-drag]')
      ?.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, clientY: 100, button: 0, pointerId: 1 }),
      )
    element.dispatchEvent(new PointerEvent('pointermove', { clientY: 160, pointerId: 1 }))
    await flushPromises()
    expect(element.dataset.dragging).toBe('true')
    expect(element.style.getPropertyValue('translate')).toBe('0 60px')
  })

  it('closes when dragged far enough from the handle', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    await drag(sheet().querySelector('[data-sheet-drag]') as Element, 120, 1000)
    expect(wrapper.emitted('close')).toEqual([['drag']])
    await flushPromises()
    expect(document.querySelector('dialog')).toBeNull()
  })

  it('closes with a quick flick from the header', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    await drag(sheet().querySelector('header') as Element, 40, 40)
    expect(wrapper.emitted('close')).toEqual([['drag']])
  })

  it('moves back after a short, slow drag', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    await drag(sheet().querySelector('[data-sheet-drag]') as Element, 40, 1000)
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(sheet().style.getPropertyValue('translate')).toBe('')
    expect(sheet().dataset.dragging).toBeUndefined()
  })

  it('ignores drags from the body and from controls in the header', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    await drag(sheet().querySelector('.content') as Element, 300, 100)
    await drag(sheet().querySelector('header button') as Element, 300, 100)
    expect(wrapper.emitted('close')).toBeUndefined()
  })

  it('has no handle and ignores drags when not draggable', async () => {
    const wrapper = mountSheet({ draggable: false })
    await flushPromises()
    expect(sheet().querySelector('[aria-hidden="true"][data-sheet-drag]')).toBeNull()
    await drag(sheet().querySelector('header') as Element, 300, 100)
    expect(wrapper.emitted('close')).toBeUndefined()
  })

  it('closes from the header button and with Escape', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    sheet().querySelector<HTMLButtonElement>('header button')?.click()
    expect(wrapper.emitted('close')).toEqual([['button']])

    const other = mountSheet()
    await flushPromises()
    other.find('dialog').element.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(other.emitted('close')).toEqual([['escape']])
  })

  it('stays over a usable page without locking its scroll when not modal', async () => {
    const wrapper = mountSheet({ modal: false })
    await flushPromises()
    expect(sheet().open).toBe(true)
    expect(document.documentElement.style.overflow).toBe('')
    sheet().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    expect(wrapper.emitted('close')).toEqual([['escape']])
  })

  it('exposes its sections with dot notation and rejects them outside a BottomSheet', () => {
    expect(BottomSheet.Header).toBe(BottomSheetHeader)
    expect(BottomSheet.Body).toBe(BottomSheetBody)
    expect(BottomSheet.Footer).toBe(BottomSheetFooter)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(BottomSheetBody)).toThrow(
      'BottomSheet.Body must be used inside a BottomSheet.',
    )
  })
})
