import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import RadioGroupItem from './RadioGroupItem.vue'
import RadioGroup from './RadioGroup.vue'

/**
 * Renders three radios with the values `free`, `pro` and `team`.
 * @returns {import('vue').VNode[]} Radios.
 */
function plans() {
  return ['free', 'pro', 'team'].map((value) => h(RadioGroupItem, { value }, () => value))
}

/**
 * Mounts a radio group with the plan radios.
 * @param {Record<string, unknown>} props Group props.
 * @returns {import('@vue/test-utils').VueWrapper} Mounted group.
 */
function mountGroup(props: Record<string, unknown> = {}) {
  return mount(RadioGroup, { props: { modelValue: 'pro', ...props }, slots: { default: plans } })
}

describe('RadioGroup', () => {
  it('is a vertical radiogroup of native radios sharing a generated name', () => {
    const wrapper = mountGroup()
    const inputs = wrapper.findAll('input')
    expect(wrapper.attributes('role')).toBe('radiogroup')
    expect(wrapper.attributes('data-orientation')).toBe('vertical')
    expect(inputs.map((input) => input.attributes('type'))).toEqual(['radio', 'radio', 'radio'])
    const names = new Set(inputs.map((input) => input.attributes('name')))
    expect(names.size).toBe(1)
    expect([...names][0]).toBeTruthy()
  })

  it('uses the given name', () => {
    const wrapper = mountGroup({ name: 'plan' })
    expect(wrapper.findAll('input').every((input) => input.attributes('name') === 'plan')).toBe(
      true,
    )
  })

  it('checks the radio whose value is selected', () => {
    const checked = mountGroup()
      .findAll('input')
      .map((input) => (input.element as HTMLInputElement).checked)
    expect(checked).toEqual([false, true, false])
  })

  it('selects a value when a radio is chosen', async () => {
    const wrapper = mountGroup()
    await wrapper.findAll('input')[2]?.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['team']])
  })

  it('returns to the selection when the parent does not accept the change', async () => {
    const wrapper = mountGroup({
      /**
       * Ignores the requested change, as a parent that rejects it would.
       * @returns {void}
       */
      'onUpdate:modelValue': () => {},
    })
    const inputs = wrapper.findAll('input')
    await inputs[0]?.setValue(true)
    await wrapper.vm.$nextTick()
    expect(inputs.map((input) => (input.element as HTMLInputElement).checked)).toEqual([
      false,
      true,
      false,
    ])
  })

  it('shares its color, size and disabled state with the radios', () => {
    const wrapper = mount(RadioGroup, {
      props: { modelValue: 'a', color: 'accent', size: 'lg', disabled: true },
      slots: {
        /**
         * Renders one radio that inherits and one that overrides the color.
         * @returns {import('vue').VNode[]} Radios.
         */
        default: () => [
          h(RadioGroupItem, { value: 'a' }, () => 'A'),
          h(RadioGroupItem, { value: 'b', color: 'danger' }, () => 'B'),
        ],
      },
    })
    const [inherits, overrides] = wrapper.findAllComponents(RadioGroupItem)
    expect(inherits?.classes()).toContain('[--rd:var(--color-accent-700)]')
    expect(inherits?.get('span').classes()).toContain('size-5')
    expect(inherits?.get('input').attributes('disabled')).toBeDefined()
    expect(overrides?.classes()).toContain('[--rd:var(--color-danger-700)]')
  })

  it('lays the radios out horizontally', () => {
    expect(mountGroup({ orientation: 'horizontal' }).classes()).toEqual(
      expect.arrayContaining(['flex-row', 'flex-wrap']),
    )
  })
})

describe('RadioGroup.Item', () => {
  it('disables only itself', () => {
    const wrapper = mount(RadioGroup, {
      props: { modelValue: 'a' },
      slots: {
        /**
         * Renders an enabled and a disabled radio.
         * @returns {import('vue').VNode[]} Radios.
         */
        default: () => [
          h(RadioGroupItem, { value: 'a' }),
          h(RadioGroupItem, { value: 'b', disabled: true }),
        ],
      },
    })
    const [enabled, disabled] = wrapper.findAll('input')
    expect(enabled?.attributes('disabled')).toBeUndefined()
    expect(disabled?.attributes('disabled')).toBeDefined()
    expect(wrapper.findAllComponents(RadioGroupItem)[1]?.attributes('data-disabled')).toBe('true')
  })

  it('passes native attributes to the input, classes to the root and renders its text', () => {
    const wrapper = mount(RadioGroup, {
      props: { modelValue: 'a' },
      slots: {
        /**
         * Renders a radio with attributes, a class and text.
         * @returns {import('vue').VNode} Radio.
         */
        default: () =>
          h(
            RadioGroupItem,
            { value: 'a', id: 'plan-a', 'aria-describedby': 'hint', class: 'items-center' },
            () => 'Plan A',
          ),
      },
    })
    const radio = wrapper.findComponent(RadioGroupItem)
    expect(radio.get('input').attributes()).toMatchObject({
      id: 'plan-a',
      'aria-describedby': 'hint',
      value: 'a',
    })
    expect(radio.classes()).toContain('items-center')
    expect(radio.classes()).not.toContain('items-start')
    expect(radio.text()).toBe('Plan A')
  })

  it('animates the dot unless the user prefers reduced motion', () => {
    const dot = mountGroup().findAllComponents(RadioGroupItem)[0]?.get('[aria-hidden="true"]')
    expect(dot?.classes()).toEqual(
      expect.arrayContaining([
        'scale-0',
        'peer-checked:scale-100',
        'motion-reduce:transition-none',
      ]),
    )
  })

  it('cannot be used outside a RadioGroup', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(RadioGroupItem, { props: { value: 'a' } })).toThrow(
      'RadioGroup.Item must be used inside a RadioGroup.',
    )
    warn.mockRestore()
  })
})
