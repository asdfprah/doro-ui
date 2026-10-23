import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Switch from './Switch.vue'

describe('Switch', () => {
  it('renders a visible native checkbox with the switch role and its text', () => {
    const wrapper = mount(Switch, { slots: { default: 'Modo oscuro' } })
    const input = wrapper.get('input')
    expect(wrapper.element.tagName).toBe('LABEL')
    expect(input.attributes('type')).toBe('checkbox')
    expect(input.attributes('role')).toBe('switch')
    expect(input.classes()).toContain('appearance-none')
    expect(wrapper.text()).toBe('Modo oscuro')
  })

  it('updates the model when toggled', async () => {
    const wrapper = mount(Switch, { props: { modelValue: false } })
    await wrapper.get('input').setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    expect(wrapper.attributes('data-state')).toBe('on')
  })

  it('returns to the model when the parent does not accept the change', async () => {
    const wrapper = mount(Switch, {
      props: {
        modelValue: true,
        /**
         * Ignores the requested change, as a parent that rejects it would.
         * @returns {void}
         */
        'onUpdate:modelValue': () => {},
      },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    await wrapper.get('input').setValue(false)
    await wrapper.vm.$nextTick()
    expect(input.checked).toBe(true)
    expect(wrapper.attributes('data-state')).toBe('on')
  })

  it.each(['start', 'end'] as const)('places the text at the %s', (labelPosition) => {
    const wrapper = mount(Switch, { props: { labelPosition }, slots: { default: 'Texto' } })
    const [first, second] = wrapper.element.children
    expect(first?.textContent === 'Texto').toBe(labelPosition === 'start')
    expect(second?.textContent === 'Texto').toBe(labelPosition === 'end')
  })

  it('renders no text element without content', () => {
    const wrapper = mount(Switch)
    expect(wrapper.element.children).toHaveLength(1)
  })

  it('disables the native input', () => {
    const wrapper = mount(Switch, { props: { disabled: true } })
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('data-disabled')).toBe('true')
  })

  it('passes native attributes to the input and classes to the root', () => {
    const wrapper = mount(Switch, {
      props: { class: 'w-full justify-between' },
      attrs: { name: 'dark', id: 'dark', 'aria-label': 'Modo oscuro' },
    })
    expect(wrapper.get('input').attributes()).toMatchObject({
      name: 'dark',
      id: 'dark',
      'aria-label': 'Modo oscuro',
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['w-full', 'justify-between']))
  })

  it('animates the thumb unless the user prefers reduced motion', () => {
    const thumb = mount(Switch).get('[aria-hidden="true"]')
    expect(thumb.classes()).toEqual(
      expect.arrayContaining([
        'transition-[translate,width,background-color]',
        'duration-200',
        'motion-reduce:transition-none',
        'peer-checked:translate-x-4',
        'peer-active:w-5',
      ]),
    )
  })

  it('applies the chosen color and size', () => {
    const wrapper = mount(Switch, { props: { color: 'danger', size: 'lg' } })
    expect(wrapper.classes()).toContain('[--sw:var(--color-danger)]')
    expect(wrapper.get('span').classes()).toEqual(expect.arrayContaining(['h-6', 'w-11']))
  })
})
