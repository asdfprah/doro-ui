import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { numberMask, patternMask } from '@doro/lib/mask'
import Input from './Input.vue'

/**
 * Types into an input: sets its text and caret and dispatches the input event.
 * @param {HTMLInputElement} element Input element.
 * @param {string} text Text after the edit.
 * @param {string} [inputType] Kind of edit.
 * @returns {Promise<void>} Resolves after Vue updates.
 */
async function type(element: HTMLInputElement, text: string, inputType = 'insertText') {
  element.value = text
  if (element.type !== 'number') element.setSelectionRange(text.length, text.length)
  element.dispatchEvent(new InputEvent('input', { inputType }))
  await nextTick()
}

describe('Input', () => {
  it('renders a native text input inside the root, with attributes on the input and classes on the root', () => {
    const wrapper = mount(Input, {
      props: { class: 'max-w-xs' },
      attrs: { placeholder: 'Correo', name: 'email', autocomplete: 'email' },
    })
    const input = wrapper.get('input')
    expect(wrapper.element.tagName).toBe('DIV')
    expect(input.attributes()).toMatchObject({
      type: 'text',
      placeholder: 'Correo',
      name: 'email',
      autocomplete: 'email',
    })
    expect(wrapper.classes()).toContain('max-w-xs')
  })

  it('updates a text model and shows external changes', async () => {
    const wrapper = mount(Input, { props: { modelValue: 'hola' } })
    const input = wrapper.get('input').element as HTMLInputElement
    expect(input.value).toBe('hola')
    await type(input, 'hola mundo')
    expect(wrapper.emitted('update:modelValue')).toEqual([['hola mundo']])
    await wrapper.setProps({ modelValue: 'chao' })
    expect(input.value).toBe('chao')
  })

  it('does not rewrite the text while the user types', async () => {
    const wrapper = mount(Input, {
      props: { modelValue: '', modelModifiers: { trim: true } },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    await type(input, 'hola ')
    await wrapper.setProps({ modelValue: 'hola' })
    expect(input.value).toBe('hola ')
    expect(wrapper.emitted('update:modelValue')).toEqual([['hola']])
    input.dispatchEvent(new Event('change'))
    expect(input.value).toBe('hola')
  })

  it('returns numbers, or null when empty, for the number type', async () => {
    const wrapper = mount(Input, { props: { type: 'number', modelValue: 5 } })
    const input = wrapper.get('input').element as HTMLInputElement
    expect(wrapper.get('input').attributes('type')).toBe('number')
    await type(input, '12')
    await type(input, '')
    expect(wrapper.emitted('update:modelValue')).toEqual([[12], [null]])
  })

  it('converts numeric text with the number modifier', async () => {
    const wrapper = mount(Input, { props: { modelValue: '', modelModifiers: { number: true } } })
    const input = wrapper.get('input').element as HTMLInputElement
    await type(input, '3.5')
    await type(input, 'abc')
    expect(wrapper.emitted('update:modelValue')).toEqual([[3.5], ['abc']])
  })

  it('formats with a mask and emits the raw value', async () => {
    const wrapper = mount(Input, {
      props: { modelValue: '1234', mask: patternMask('##/##/####') },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    expect(input.value).toBe('12/34')
    await type(input, '12/345')
    expect(input.value).toBe('12/34/5')
    expect(wrapper.emitted('update:modelValue')).toEqual([['12345']])
  })

  it('emits the formatted value when the mask asks for it and renders number masks as text', async () => {
    const wrapper = mount(Input, {
      props: {
        type: 'number',
        modelValue: '',
        mask: numberMask({ prefix: '$', output: 'formatted' }),
      },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    expect(wrapper.get('input').attributes('type')).toBe('text')
    await type(input, '5000')
    expect(input.value).toBe('$5.000')
    expect(wrapper.emitted('update:modelValue')).toEqual([['$5.000']])
  })

  it('ignores characters the mask rejects', async () => {
    const wrapper = mount(Input, { props: { modelValue: '', mask: patternMask('###') } })
    const input = wrapper.get('input').element as HTMLInputElement
    await type(input, 'a')
    expect(input.value).toBe('')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders the prefix and suffix and focuses the input when their area is clicked', async () => {
    const wrapper = mount(Input, {
      attachTo: document.body,
      slots: { prefix: '<span class="icon">$</span>', suffix: '<button type="button">x</button>' },
    })
    const input = wrapper.get('input').element
    await wrapper.get('.icon').trigger('click')
    expect(document.activeElement).toBe(input)
    ;(document.activeElement as HTMLElement).blur()
    await wrapper.get('button').trigger('click')
    expect(document.activeElement).not.toBe(input)
    wrapper.unmount()
  })

  it('applies disabled, read-only and invalid states', () => {
    const wrapper = mount(Input, {
      props: { disabled: true, readonly: true },
      attrs: { 'aria-invalid': 'true' },
    })
    const input = wrapper.get('input')
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('readonly')).toBeDefined()
    expect(wrapper.attributes()).toMatchObject({
      'data-disabled': 'true',
      'data-readonly': 'true',
      'data-invalid': 'true',
    })
  })

  it('exposes a focus method and applies the size', () => {
    const wrapper = mount(Input, { props: { size: 'lg' }, attachTo: document.body })
    wrapper.vm.focus()
    expect(document.activeElement).toBe(wrapper.get('input').element)
    expect(wrapper.classes()).toContain('h-12')
    wrapper.unmount()
  })
})
