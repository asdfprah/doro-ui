import { describe, expect, it } from 'vitest'
import { shallowRef } from 'vue'
import { numberMask, patternMask, type Mask } from '@doro/lib/mask'
import { useMask } from './useMask'

/**
 * Creates an input with a mask applied and its initial text.
 * @param {Mask | undefined} mask Mask to apply.
 * @param {string} [initial] Initial model value.
 * @returns {{ element: HTMLInputElement, masked: import('./useMask').UseMaskReturn }} Input and mask helpers.
 */
function setup(mask: Mask | undefined, initial = '') {
  const element = document.createElement('input')
  document.body.append(element)
  const masked = useMask(shallowRef(element), mask)
  masked.sync(initial)
  return { element, masked }
}

/**
 * Simulates an edit that leaves the input with a text and a caret position.
 * @param {HTMLInputElement} element Input element.
 * @param {string} text Text after the edit.
 * @param {number} caret Caret position after the edit.
 * @param {string} inputType Kind of edit.
 * @returns {InputEvent} The input event to handle.
 */
function edit(element: HTMLInputElement, text: string, caret: number, inputType: string) {
  element.value = text
  element.setSelectionRange(caret, caret)
  return new InputEvent('input', { inputType })
}

const date = patternMask('##/##/####')

describe('useMask', () => {
  it('formats typed text and places the caret after it', () => {
    const { element, masked } = setup(date, '12')
    expect(masked.handleInput(edit(element, '123', 3, 'insertText'))).toEqual({
      raw: '123',
      formatted: '12/3',
    })
    expect(element.value).toBe('12/3')
    expect(element.selectionStart).toBe(4)
  })

  it('keeps the caret after the same characters when typing in the middle', () => {
    const { element, masked } = setup(date, '1234')
    masked.handleInput(edit(element, '192/34', 2, 'insertText'))
    expect(element.value).toBe('19/23/4')
    expect(element.selectionStart).toBe(2)
  })

  it('deletes the character before a separator removed with backspace', () => {
    const { element, masked } = setup(date, '1234')
    expect(masked.handleInput(edit(element, '1234', 2, 'deleteContentBackward'))?.raw).toBe('134')
    expect(element.value).toBe('13/4')
    expect(element.selectionStart).toBe(1)
  })

  it('deletes the character after a separator removed with delete', () => {
    const { element, masked } = setup(date, '1234')
    masked.handleInput(edit(element, '1234', 2, 'deleteContentForward'))
    expect(element.value).toBe('12/4')
  })

  it('rejects edits that do not fit and restores the previous text and caret', () => {
    const plate = patternMask('AA-##')
    const { element, masked } = setup(plate, 'AB1')
    expect(masked.handleInput(edit(element, 'AB-1A', 5, 'insertText'))).toBeNull()
    expect(element.value).toBe('AB-1')
    expect(element.selectionStart).toBe(4)
  })

  it('formats pasted text', () => {
    const { element, masked } = setup(numberMask({ prefix: '$' }))
    masked.handleInput(edit(element, '1234567', 7, 'insertFromPaste'))
    expect(element.value).toBe('$1.234.567')
  })

  it('waits for input methods to finish composing', () => {
    const { element, masked } = setup(date)
    masked.onCompositionStart()
    expect(masked.handleInput(edit(element, '123', 3, 'insertCompositionText'))).toBeNull()
    expect(element.value).toBe('123')
    expect(masked.onCompositionEnd(new Event('compositionend'))?.formatted).toBe('12/3')
  })

  it('renders raw or formatted model values', () => {
    const raw = setup(date).masked
    const formatted = setup(patternMask('##/##', { output: 'formatted' })).masked
    expect(raw.render('1234')).toBe('12/34')
    expect(formatted.render('12/34')).toBe('12/34')
    expect(raw.render(null)).toBe('')
  })

  it('leaves the text untouched without a mask', () => {
    const { element, masked } = setup(undefined, 'hola')
    expect(element.value).toBe('hola')
    expect(masked.handleInput(edit(element, 'hola!', 5, 'insertText'))).toBeNull()
    expect(element.value).toBe('hola!')
  })
})
