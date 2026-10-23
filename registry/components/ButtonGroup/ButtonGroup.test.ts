import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Button from '@doro/components/Button/Button.vue'
import ButtonGroup from './ButtonGroup.vue'

describe('ButtonGroup', () => {
  it('is a horizontal group that joins its children', () => {
    const wrapper = mount(ButtonGroup, { attrs: { 'aria-label': 'Acciones' } })
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.attributes('aria-label')).toBe('Acciones')
    expect(wrapper.attributes('data-orientation')).toBe('horizontal')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['*:not-first:rounded-s-none', '*:not-last:rounded-e-none']),
    )
  })

  it('joins the children vertically', () => {
    const wrapper = mount(ButtonGroup, { props: { orientation: 'vertical' } })
    expect(wrapper.attributes('data-orientation')).toBe('vertical')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['flex-col', '*:not-first:-mt-px']))
  })

  it('shares its color, variant and size with buttons that do not set their own', () => {
    const wrapper = mount(ButtonGroup, {
      props: { color: 'accent', variant: 'outline', size: 'lg' },
      slots: {
        /**
         * Renders one button that inherits and one that overrides the variant.
         * @returns {import('vue').VNode[]} Buttons.
         */
        default: () => [h(Button, () => 'Uno'), h(Button, { variant: 'solid' }, () => 'Dos')],
      },
    })
    const [inherits, overrides] = wrapper.findAllComponents(Button)
    expect(inherits?.attributes('data-variant')).toBe('outline')
    expect(inherits?.classes()).toEqual(
      expect.arrayContaining(['[--btn:var(--color-accent)]', 'h-12']),
    )
    expect(overrides?.attributes('data-variant')).toBe('solid')
    expect(overrides?.classes()).toContain('[--btn:var(--color-accent)]')
  })

  it('keeps every button working on its own', async () => {
    const wrapper = mount(ButtonGroup, {
      slots: {
        /**
         * Renders two independent buttons.
         * @returns {import('vue').VNode[]} Buttons.
         */
        default: () => [h(Button, () => 'Uno'), h(Button, { disabled: true }, () => 'Dos')],
      },
    })
    const [first, second] = wrapper.findAllComponents(Button)
    await first?.trigger('click')
    await second?.trigger('click')
    expect(first?.emitted('click')).toHaveLength(1)
    expect(second?.emitted('click')).toBeUndefined()
  })
})
