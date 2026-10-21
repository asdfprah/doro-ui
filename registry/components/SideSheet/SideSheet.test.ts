import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { SideSheet } from './index'
import SideSheetBody from './SideSheetBody.vue'
import SideSheetFooter from './SideSheetFooter.vue'
import SideSheetHeader from './SideSheetHeader.vue'
import SideSheetRoot from './SideSheet.vue'

const wrappers: VueWrapper[] = []

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.removeAttribute('style')
  vi.restoreAllMocks()
})

/**
 * Mounts an open side sheet with a header, body and footer, keeping `open` in sync like
 * `v-model:open`.
 * @param {Record<string, unknown>} [props] SideSheet props.
 * @returns {VueWrapper} Mounted side sheet.
 */
function mountSheet(props: Record<string, unknown> = {}) {
  const wrapper: VueWrapper = mount(SideSheetRoot, {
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
        h(SideSheetHeader, () => 'Filtros'),
        h(SideSheetBody, () => h('a', { href: '#' }, 'Enlace')),
        h(SideSheetFooter, () => 'Acciones'),
      ],
    },
  })
  wrappers.push(wrapper)
  return wrapper
}

/**
 * Finds the rendered dialog.
 * @returns {HTMLDialogElement | null} The dialog, or null when it is not rendered.
 */
function dialog(): HTMLDialogElement | null {
  return document.querySelector('dialog')
}

describe('SideSheet', () => {
  it('renders nothing while closed', () => {
    mountSheet({ open: false })
    expect(dialog()).toBeNull()
  })

  it('opens as a modal from the start edge, named by its header, locking the page scroll', async () => {
    mountSheet()
    await flushPromises()
    const element = dialog()
    expect(element?.open).toBe(true)
    expect(element?.dataset).toMatchObject({ state: 'open', side: 'start' })
    expect(element?.classList).toContain('-translate-x-full')
    expect(element?.classList).toContain('w-96')
    expect(element?.getAttribute('aria-labelledby')).toBe(
      element?.querySelector('header > div')?.id,
    )
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('slides from the end edge', async () => {
    mountSheet({ side: 'end' })
    await flushPromises()
    expect(dialog()?.classList).toContain('translate-x-full')
    expect(dialog()?.classList).toContain('end-0')
  })

  it('accepts width presets and any CSS length', async () => {
    mountSheet({ width: 'xl' })
    await flushPromises()
    expect(dialog()?.classList).toContain('w-[40rem]')
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())

    mountSheet({ width: 'calc(100% - 4rem)' })
    await flushPromises()
    expect(dialog()?.classList).toContain('w-(--side-sheet-width)')
    expect(dialog()?.style.getPropertyValue('--side-sheet-width')).toBe('calc(100% - 4rem)')
  })

  it('does not close when its content is clicked, but does on the backdrop', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    const element = dialog() as HTMLDialogElement
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 384, 800))
    element
      .querySelector('a')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 50, clientY: 50 }))
    expect(wrapper.emitted('close')).toBeUndefined()
    element.dispatchEvent(new MouseEvent('click', { clientX: 600, clientY: 300 }))
    expect(wrapper.emitted('close')).toEqual([['backdrop']])
  })

  it('closes with Escape and from the header button, unmounting its content', async () => {
    const wrapper = mountSheet()
    await flushPromises()
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }))
    await flushPromises()
    expect(wrapper.emitted('close')).toEqual([['escape']])
    expect(dialog()).toBeNull()

    const other = mountSheet()
    await flushPromises()
    dialog()?.querySelector<HTMLButtonElement>('header button')?.click()
    await flushPromises()
    expect(other.emitted('close')).toEqual([['button']])
    expect(document.documentElement.style.overflow).toBe('')
  })

  describe('non-modal', () => {
    it('floats over a usable page without locking its scroll', async () => {
      mountSheet({ modal: false })
      await flushPromises()
      expect(dialog()?.open).toBe(true)
      expect(document.documentElement.style.overflow).toBe('')
    })

    it('closes with Escape pressed inside it, unless disabled', async () => {
      const wrapper = mountSheet({ modal: false })
      await flushPromises()
      dialog()
        ?.querySelector('a')
        ?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
        )
      expect(wrapper.emitted('close')).toEqual([['escape']])

      const persistent = mountSheet({ modal: false, closeOnEscape: false })
      await flushPromises()
      persistent
        .find('dialog')
        .element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(persistent.emitted('close')).toBeUndefined()
    })

    it('ignores clicks outside it', async () => {
      const wrapper = mountSheet({ modal: false })
      await flushPromises()
      const element = dialog() as HTMLDialogElement
      vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 384, 800))
      element.dispatchEvent(new MouseEvent('click', { clientX: 600, clientY: 300 }))
      expect(wrapper.emitted('close')).toBeUndefined()
    })
  })

  it('exposes its sections with dot notation and rejects them outside a SideSheet', () => {
    expect(SideSheet.Header).toBe(SideSheetHeader)
    expect(SideSheet.Body).toBe(SideSheetBody)
    expect(SideSheet.Footer).toBe(SideSheetFooter)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(SideSheetFooter)).toThrow(
      'SideSheet.Footer must be used inside a SideSheet.',
    )
  })
})
