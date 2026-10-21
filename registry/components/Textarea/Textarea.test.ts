import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Textarea from './Textarea.vue'

/**
 * Types into a textarea: sets its text and dispatches the input event.
 * @param {HTMLTextAreaElement} element Textarea element.
 * @param {string} text Text after the edit.
 * @returns {Promise<void>} Resolves after Vue updates.
 */
async function type(element: HTMLTextAreaElement, text: string) {
  element.value = text
  element.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }))
  await nextTick()
}

describe('Textarea', () => {
  it('renders a native textarea with its attributes and classes', () => {
    const wrapper = mount(Textarea, {
      props: { class: 'min-h-40' },
      attrs: { placeholder: 'Comentario', name: 'comment', rows: 5, maxlength: 200 },
    })
    expect(wrapper.element.tagName).toBe('TEXTAREA')
    expect(wrapper.attributes()).toMatchObject({
      placeholder: 'Comentario',
      name: 'comment',
      rows: '5',
      maxlength: '200',
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['min-h-40', 'resize-y', 'rounded-md']),
    )
  })

  it('updates the model and shows external changes', async () => {
    const wrapper = mount(Textarea, { props: { modelValue: 'hola' } })
    const element = wrapper.element as HTMLTextAreaElement
    expect(element.value).toBe('hola')
    await type(element, 'hola\nmundo')
    expect(wrapper.emitted('update:modelValue')).toEqual([['hola\nmundo']])
    await wrapper.setProps({ modelValue: 'chao' })
    await nextTick()
    expect(element.value).toBe('chao')
  })

  it('trims the model without rewriting the text while typing', async () => {
    const wrapper = mount(Textarea, { props: { modelValue: '', modelModifiers: { trim: true } } })
    const element = wrapper.element as HTMLTextAreaElement
    await type(element, 'hola ')
    await wrapper.setProps({ modelValue: 'hola' })
    expect(element.value).toBe('hola ')
    element.dispatchEvent(new Event('change'))
    expect(element.value).toBe('hola')
  })

  it('uses the minimum rows and disables manual resizing with autosize', () => {
    const wrapper = mount(Textarea, {
      props: { autosize: true, minRows: 3, maxRows: 8 },
      attrs: { rows: 10 },
    })
    expect(wrapper.attributes('rows')).toBe('3')
    expect(wrapper.classes()).toContain('resize-none')
    expect(wrapper.element.style.height).not.toBe('')
  })

  it('applies disabled, read-only and invalid states and the size', () => {
    const wrapper = mount(Textarea, {
      props: { disabled: true, readonly: true, size: 'lg' },
      attrs: { 'aria-invalid': 'true' },
    })
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('readonly')).toBeDefined()
    expect(wrapper.attributes()).toMatchObject({
      'data-disabled': 'true',
      'data-readonly': 'true',
      'data-invalid': 'true',
    })
    expect(wrapper.classes()).toContain('py-3')
  })

  it('exposes a focus method', () => {
    const wrapper = mount(Textarea, { attachTo: document.body })
    wrapper.vm.focus()
    expect(document.activeElement).toBe(wrapper.element)
    wrapper.unmount()
  })
})
