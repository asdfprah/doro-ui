import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import Button from '@doro/components/Button/Button.vue'
import ButtonGroup from '@doro/components/ButtonGroup/ButtonGroup.vue'
import type { PopoverTriggerProps } from '@doro/components/Popover/types'
import { DropdownMenu, DropdownMenuItem } from '@doro/components/DropdownMenu'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('Split button: ButtonGroup with a DropdownMenu', () => {
  it('joins the menu trigger with the main button and opens the menu from it', async () => {
    const wrapper = mount(ButtonGroup, {
      attachTo: document.body,
      attrs: { 'aria-label': 'Guardar' },
      slots: {
        /**
         * Renders the main action and the menu trigger.
         * @returns {import('vue').VNode[]} Group content.
         */
        default: () => [
          h(Button, () => 'Guardar'),
          h(DropdownMenu, null, {
            /**
             * Renders the trigger as a Button.
             * @param {{ props: PopoverTriggerProps }} scope Trigger props.
             * @returns {import('vue').VNode} Trigger.
             */
            trigger: ({ props }: { props: PopoverTriggerProps }) =>
              h(Button, { ...props, size: 'icon', 'aria-label': 'Más opciones' }, () => '⌄'),
            /**
             * Renders one item.
             * @returns {import('vue').VNode} Item.
             */
            default: () => h(DropdownMenuItem, () => 'Guardar como borrador'),
          }),
        ],
      },
    })

    const buttons = wrapper.findAll(':scope > button')
    expect(buttons).toHaveLength(2)
    expect(wrapper.element.children).toHaveLength(2)

    const trigger = buttons[1]?.element as HTMLButtonElement
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    trigger.click()
    await flushPromises()
    expect(document.querySelector('[role="menu"]')?.textContent).toBe('Guardar como borrador')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(wrapper.element.children).toHaveLength(2)
    wrapper.unmount()
  })
})
