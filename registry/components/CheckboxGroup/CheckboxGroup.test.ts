import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Checkbox from '@doro/components/Checkbox/Checkbox.vue'
import CheckboxGroup from './CheckboxGroup.vue'

/**
 * Renders three checkboxes with the values `a`, `b` and `c`.
 * @returns {import('vue').VNode[]} Checkboxes.
 */
function options() {
  return ['a', 'b', 'c'].map((value) => h(Checkbox, { value }, () => value.toUpperCase()))
}

describe('CheckboxGroup', () => {
  it('is a vertical group of checkboxes', () => {
    const wrapper = mount(CheckboxGroup, {
      attrs: { 'aria-label': 'Letras' },
      slots: { default: options },
    })
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.attributes('aria-label')).toBe('Letras')
    expect(wrapper.attributes('data-orientation')).toBe('vertical')
    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(3)
  })

  it('checks the checkboxes whose value is selected', () => {
    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: ['b'] },
      slots: { default: options },
    })
    const checked = wrapper
      .findAll('input')
      .map((input) => (input.element as HTMLInputElement).checked)
    expect(checked).toEqual([false, true, false])
  })

  it('adds and removes values when the checkboxes are toggled', async () => {
    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: ['b'] },
      slots: { default: options },
    })
    const [first, second] = wrapper.findAll('input')
    await first?.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['b', 'a']])

    await wrapper.setProps({ modelValue: ['b', 'a'] })
    await second?.setValue(false)
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['a']])
  })

  it('shares its name, color, size and disabled state', () => {
    const wrapper = mount(CheckboxGroup, {
      props: { name: 'letters', color: 'accent', size: 'sm', disabled: true },
      slots: {
        /**
         * Renders one checkbox that inherits and one that overrides the color.
         * @returns {import('vue').VNode[]} Checkboxes.
         */
        default: () => [
          h(Checkbox, { value: 'a' }, () => 'A'),
          h(Checkbox, { value: 'b', color: 'danger' }, () => 'B'),
        ],
      },
    })
    const [inherits, overrides] = wrapper.findAllComponents(Checkbox)
    expect(inherits?.get('input').attributes('name')).toBe('letters')
    expect(inherits?.get('input').attributes('disabled')).toBeDefined()
    expect(inherits?.classes()).toContain('[--cb:var(--color-accent)]')
    expect(inherits?.get('span').classes()).toContain('size-3.5')
    expect(overrides?.classes()).toContain('[--cb:var(--color-danger)]')
  })

  it('lays the checkboxes out horizontally', () => {
    const wrapper = mount(CheckboxGroup, { props: { orientation: 'horizontal' } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['flex-row', 'flex-wrap']))
  })
})
