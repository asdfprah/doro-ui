import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref, type VNode } from 'vue'
import type { PopoverTriggerProps } from '@doro/components/Popover/types'
import { DropdownMenu } from './index'
import DropdownMenuGroup from './DropdownMenuGroup.vue'
import DropdownMenuItem from './DropdownMenuItem.vue'
import DropdownMenuLabel from './DropdownMenuLabel.vue'
import DropdownMenuSeparator from './DropdownMenuSeparator.vue'
import type { DropdownMenuSelectEvent } from './types'
import DropdownMenuRoot from './DropdownMenu.vue'

const wrappers: VueWrapper[] = []
const selected: string[] = []

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  selected.splice(0)
  document.body.innerHTML = ''
})

/**
 * Builds an item that records its selection.
 * @param {string} name Item text.
 * @param {Record<string, unknown>} [props] Item props.
 * @returns {VNode} Item.
 */
function item(name: string, props: Record<string, unknown> = {}): VNode {
  return h(
    DropdownMenuItem,
    {
      /**
       * Records the selection.
       * @returns {void}
       */
      onSelect: () => selected.push(name),
      ...props,
    },
    () => name,
  )
}

/**
 * Mounts a menu with Editar, Duplicar, a disabled Archivar and a danger Eliminar, keeping `open`
 * in sync like `v-model:open`.
 * @param {Record<string, unknown>} [props] DropdownMenu props.
 * @param {VNode[]} [content] Menu content replacing the default items.
 * @returns {VueWrapper} Mounted menu.
 */
function mountMenu(props: Record<string, unknown> = {}, content?: VNode[]) {
  const wrapper = mount(
    defineComponent({
      /**
       * Renders the menu with a button trigger.
       * @returns {() => VNode} Render function.
       */
      setup() {
        const open = ref(false)
        return () =>
          h(
            DropdownMenuRoot,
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
               * @returns {VNode} Trigger.
               */
              trigger: ({ props: triggerProps }: { props: PopoverTriggerProps }) =>
                h('button', { ...triggerProps, id: 'trigger' }, 'Acciones'),
              /**
               * Renders the menu content.
               * @returns {VNode[]} Items.
               */
              default: () =>
                content ?? [
                  item('Editar'),
                  item('Duplicar'),
                  item('Archivar', { disabled: true }),
                  h(DropdownMenuSeparator),
                  item('Eliminar', { color: 'danger' }),
                ],
            },
          )
      },
    }),
    { attachTo: document.body },
  )
  wrappers.push(wrapper)
  return wrapper
}

/**
 * Finds the trigger button.
 * @returns {HTMLElement} Trigger.
 */
function trigger(): HTMLElement {
  return document.getElementById('trigger') as HTMLElement
}

/**
 * Finds the open menu.
 * @returns {HTMLElement | null} Menu, or null when closed.
 */
function menu(): HTMLElement | null {
  return document.querySelector('[role="menu"]')
}

/**
 * Presses a key on the focused element.
 * @param {string} key Key name.
 * @returns {Promise<void>} Resolves after Vue updates.
 */
async function press(key: string): Promise<void> {
  const target = document.activeElement ?? document.body
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await flushPromises()
}

/**
 * Text of the focused element.
 * @returns {string | undefined} Its text.
 */
function focused(): string | undefined {
  return document.activeElement?.textContent?.trim()
}

describe('DropdownMenu', () => {
  it('announces a menu and opens it with the first item focused', async () => {
    mountMenu()
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu')
    trigger().click()
    await flushPromises()
    expect(menu()).not.toBeNull()
    expect(menu()?.querySelectorAll('[role="menuitem"]')).toHaveLength(4)
    expect(focused()).toBe('Editar')
  })

  it('moves with the arrows, wrapping and skipping disabled items, and with Home and End', async () => {
    mountMenu()
    trigger().click()
    await flushPromises()
    await press('ArrowDown')
    expect(focused()).toBe('Duplicar')
    await press('ArrowDown')
    expect(focused()).toBe('Eliminar')
    await press('ArrowDown')
    expect(focused()).toBe('Editar')
    await press('ArrowUp')
    expect(focused()).toBe('Eliminar')
    await press('Home')
    expect(focused()).toBe('Editar')
    await press('End')
    expect(focused()).toBe('Eliminar')
  })

  it('jumps to the item that starts with the typed letters', async () => {
    mountMenu()
    trigger().click()
    await flushPromises()
    await press('e')
    expect(focused()).toBe('Eliminar')
    await press('d')
    expect(focused()).toBe('Editar')
  })

  it('opens from the trigger with the arrow keys', async () => {
    mountMenu()
    trigger().focus()
    await press('ArrowUp')
    expect(focused()).toBe('Eliminar')
  })

  it('selects an item, closes and returns the focus to the trigger', async () => {
    const wrapper = mountMenu()
    trigger().click()
    await flushPromises()
    ;(document.activeElement as HTMLElement).click()
    await flushPromises()
    expect(selected).toEqual(['Editar'])
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger())
    expect(wrapper.findComponent(DropdownMenuRoot).emitted('close')).toEqual([['action']])
  })

  it('stays open when the selection is prevented and ignores disabled items', async () => {
    mountMenu({}, [
      item('Confirmar', {
        /**
         * Keeps the menu open.
         * @param {DropdownMenuSelectEvent} event Select event.
         * @returns {void}
         */
        onSelect: (event: DropdownMenuSelectEvent) => {
          selected.push('Confirmar')
          event.preventDefault()
        },
      }),
      item('Bloqueado', { disabled: true }),
    ])
    trigger().click()
    await flushPromises()
    const [confirm, blocked] = menu()?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    confirm?.click()
    blocked?.click()
    await flushPromises()
    expect(selected).toEqual(['Confirmar'])
    expect(menu()).not.toBeNull()
    expect(blocked?.getAttribute('aria-disabled')).toBe('true')
  })

  it('opens as a context menu at the pointer', async () => {
    mountMenu({ trigger: 'contextmenu' })
    trigger().dispatchEvent(
      new MouseEvent('contextmenu', {
        button: 2,
        clientX: 200,
        clientY: 150,
        bubbles: true,
        cancelable: true,
      }),
    )
    await flushPromises()
    expect(menu()?.style.left).toBe('200px')
    expect(focused()).toBe('Editar')
  })

  it('names groups by their label and renders labels and separators', async () => {
    mountMenu({}, [
      h(DropdownMenuLabel, () => 'ana@doro.cl'),
      h(DropdownMenuGroup, { label: 'Cuenta' }, () => [item('Perfil')]),
      h(DropdownMenuSeparator),
    ])
    trigger().click()
    await flushPromises()
    const group = menu()?.querySelector('[role="group"]')
    expect(group?.getAttribute('aria-labelledby')).toBe(group?.firstElementChild?.id)
    expect(menu()?.querySelector('[role="presentation"]')?.textContent).toBe('ana@doro.cl')
    expect(menu()?.querySelector('[role="separator"]')).not.toBeNull()
  })

  it('exposes its parts with dot notation and rejects them outside a menu', () => {
    expect(DropdownMenu.Item).toBe(DropdownMenuItem)
    expect(DropdownMenu.Separator).toBe(DropdownMenuSeparator)
    expect(DropdownMenu.Label).toBe(DropdownMenuLabel)
    expect(DropdownMenu.Group).toBe(DropdownMenuGroup)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(DropdownMenuItem)).toThrow(
      'DropdownMenu.Item must be used inside a DropdownMenu.',
    )
    vi.restoreAllMocks()
  })
})
