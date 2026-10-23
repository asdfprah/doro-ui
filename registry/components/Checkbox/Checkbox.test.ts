import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Checkbox from './Checkbox.vue'

describe('Checkbox', () => {
  it('renders a visible native checkbox wrapped by a label with its text', () => {
    const wrapper = mount(Checkbox, { slots: { default: 'Recibir novedades' } })
    const input = wrapper.get('input')
    expect(wrapper.element.tagName).toBe('LABEL')
    expect(input.attributes('type')).toBe('checkbox')
    expect(input.classes()).toContain('appearance-none')
    expect(input.classes()).not.toContain('hidden')
    expect(wrapper.text()).toBe('Recibir novedades')
  })

  it('updates a boolean model when toggled', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false } })
    await wrapper.get('input').setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('reflects the model and returns to it when the parent does not accept the change', async () => {
    const wrapper = mount(Checkbox, {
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
    expect(input.checked).toBe(true)
    await wrapper.get('input').setValue(false)
    await wrapper.vm.$nextTick()
    expect(input.checked).toBe(true)
    expect(wrapper.attributes('data-state')).toBe('checked')
  })

  it('adds and removes its value from an array model', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: ['a'], value: 'b' } })
    await wrapper.get('input').setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])

    await wrapper.setProps({ modelValue: ['a', 'b'] })
    await wrapper.get('input').setValue(false)
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([['a']])
  })

  it('shows the indeterminate state on the native input', async () => {
    const wrapper = mount(Checkbox, { props: { indeterminate: true } })
    const input = wrapper.get('input').element as HTMLInputElement
    expect(input.indeterminate).toBe(true)
    expect(wrapper.attributes('data-state')).toBe('indeterminate')

    await wrapper.setProps({ indeterminate: false })
    expect(input.indeterminate).toBe(false)
    expect(wrapper.attributes('data-state')).toBe('unchecked')
  })

  it('keeps the indeterminate state controlled by the prop after a click', async () => {
    const wrapper = mount(Checkbox, { props: { indeterminate: true, modelValue: false } })
    const input = wrapper.get('input').element as HTMLInputElement
    await wrapper.get('input').setValue(true)
    await wrapper.vm.$nextTick()
    expect(input.indeterminate).toBe(true)
  })

  it('disables the native input', () => {
    const wrapper = mount(Checkbox, { props: { disabled: true } })
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('data-disabled')).toBe('true')
  })

  it('passes native attributes to the input and classes to the root', () => {
    const wrapper = mount(Checkbox, {
      props: { value: 'news', class: 'items-center' },
      attrs: { name: 'prefs', id: 'news', 'aria-label': 'Novedades', required: true },
    })
    const input = wrapper.get('input')
    expect(input.attributes()).toMatchObject({
      name: 'prefs',
      id: 'news',
      value: 'news',
      'aria-label': 'Novedades',
    })
    expect(input.attributes('required')).toBeDefined()
    expect(wrapper.classes()).toContain('items-center')
    expect(wrapper.classes()).not.toContain('items-start')
  })

  it('applies the chosen color and size', () => {
    const wrapper = mount(Checkbox, { props: { color: 'success', size: 'lg' } })
    expect(wrapper.classes()).toContain('[--cb:var(--color-success)]')
    expect(wrapper.get('span').classes()).toContain('size-5')
  })
})
