import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { Modal } from './index'
import ModalBody from './ModalBody.vue'
import ModalFooter from './ModalFooter.vue'
import ModalHeader from './ModalHeader.vue'
import ModalRoot from './Modal.vue'

type ModalSections = { header?: Record<string, unknown> }

const wrappers: VueWrapper[] = []

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.removeAttribute('style')
  vi.restoreAllMocks()
})

/**
 * Mounts an open modal with a header, body and footer, keeping `open` in sync like `v-model:open`.
 * @param {Record<string, unknown>} [props] Modal props.
 * @param {ModalSections} [sections] Props for the sections.
 * @returns {VueWrapper} Mounted modal.
 */
function mountModal(props: Record<string, unknown> = {}, sections: ModalSections = {}) {
  const wrapper: VueWrapper = mount(ModalRoot, {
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
       * Renders the modal sections.
       * @returns {import('vue').VNode[]} Sections.
       */
      default: () => [
        h(ModalHeader, sections.header ?? {}, () => 'Editar perfil'),
        h(ModalBody, () => h('input', { 'aria-label': 'Nombre' })),
        h(ModalFooter, () => 'Acciones'),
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

describe('Modal', () => {
  it('renders nothing while closed', () => {
    mountModal({ open: false })
    expect(dialog()).toBeNull()
  })

  it('shows a modal dialog named by its header and locks the page scroll', async () => {
    mountModal()
    await flushPromises()
    const element = dialog()
    expect(element?.open).toBe(true)
    expect(element?.dataset.state).toBe('open')
    expect(element?.getAttribute('aria-labelledby')).toBe(
      element?.querySelector('header > div')?.id,
    )
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('closes from the header button and unmounts its content', async () => {
    const wrapper = mountModal()
    await flushPromises()
    dialog()?.querySelector<HTMLButtonElement>('header button')?.click()
    await flushPromises()
    expect(wrapper.emitted('close')).toEqual([['button']])
    expect(wrapper.emitted('update:open')).toEqual([[false]])
    expect(dialog()).toBeNull()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('closes with Escape unless disabled', async () => {
    const wrapper = mountModal()
    await flushPromises()
    const cancel = new Event('cancel', { cancelable: true })
    dialog()?.dispatchEvent(cancel)
    expect(cancel.defaultPrevented).toBe(true)
    expect(wrapper.emitted('close')).toEqual([['escape']])

    const persistent = mountModal({ closeOnEscape: false })
    await flushPromises()
    persistent.find('dialog').element.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(persistent.emitted('close')).toBeUndefined()
  })

  it('closes when the backdrop is clicked unless disabled', async () => {
    const wrapper = mountModal()
    await flushPromises()
    const element = dialog() as HTMLDialogElement
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 400, 300))

    element.dispatchEvent(new MouseEvent('click', { clientX: 200, clientY: 200 }))
    element
      .querySelector('input')
      ?.dispatchEvent(new MouseEvent('click', { clientX: 10, clientY: 10, bubbles: true }))
    expect(wrapper.emitted('close')).toBeUndefined()

    element.dispatchEvent(new MouseEvent('click', { clientX: 10, clientY: 10 }))
    expect(wrapper.emitted('close')).toEqual([['backdrop']])
  })

  it('ignores backdrop clicks when closeOnBackdrop is false', async () => {
    const wrapper = mountModal({ closeOnBackdrop: false })
    await flushPromises()
    const element = dialog() as HTMLDialogElement
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 400, 300))
    element.dispatchEvent(new MouseEvent('click', { clientX: 10, clientY: 10 }))
    expect(wrapper.emitted('close')).toBeUndefined()
  })

  it('stays in sync when the browser closes the dialog on its own', async () => {
    const wrapper = mountModal()
    await flushPromises()
    dialog()?.close()
    await flushPromises()
    expect(wrapper.emitted('update:open')).toEqual([[false]])
    expect(dialog()).toBeNull()
  })

  it('hides the close button when the header is not closable and applies the size', async () => {
    mountModal({ size: 'xl', class: 'p-2' }, { header: { closable: false } })
    await flushPromises()
    expect(dialog()?.querySelector('header button')).toBeNull()
    expect(dialog()?.classList).toContain('max-w-4xl')
    expect(dialog()?.classList).toContain('p-2')
  })

  it('exposes its sections with dot notation', () => {
    expect(Modal.Header).toBe(ModalHeader)
    expect(Modal.Body).toBe(ModalBody)
    expect(Modal.Footer).toBe(ModalFooter)
  })

  it('cannot render its sections outside a Modal', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(ModalBody)).toThrow('Modal.Body must be used inside a Modal.')
  })
})
