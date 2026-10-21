import { toValue, type MaybeRefOrGetter, type ShallowRef } from 'vue'
import { caretPosition, type Mask } from '@doro/lib/mask'

/**
 * Value of a masked input after an edit.
 * @property {string} raw Characters accepted by the mask, without separators.
 * @property {string} formatted Text shown in the input.
 */
export interface MaskedValue {
  raw: string
  formatted: string
}

/**
 * Helpers returned by {@link useMask}.
 * @property {(value: unknown) => string} render Formats a model value for display.
 * @property {(value: unknown) => void} sync Writes a model value into the input.
 * @property {(event: Event) => MaskedValue | null} handleInput Formats the input after an edit; returns null when the edit is rejected or still being composed.
 * @property {() => void} onCompositionStart Pauses formatting while an input method composes characters.
 * @property {(event: Event) => MaskedValue | null} onCompositionEnd Formats the composed text.
 */
export interface UseMaskReturn {
  render: (value: unknown) => string
  sync: (value: unknown) => void
  handleInput: (event: Event) => MaskedValue | null
  onCompositionStart: () => void
  onCompositionEnd: (event: Event) => MaskedValue | null
}

/**
 * Applies a mask to a native input as the user types, pastes or deletes. It keeps the caret
 * after the same characters, deletes the character next to a separator instead of the
 * separator itself, rejects edits that do not fit the mask and waits for input methods to
 * finish composing. Without a mask every helper leaves the text untouched.
 * @param {Readonly<ShallowRef<HTMLInputElement | null>>} input Input element.
 * @param {MaybeRefOrGetter<Mask | undefined>} mask Mask to apply.
 * @returns {UseMaskReturn} Helpers to connect to the input events and the model.
 */
export function useMask(
  input: Readonly<ShallowRef<HTMLInputElement | null>>,
  mask: MaybeRefOrGetter<Mask | undefined>,
): UseMaskReturn {
  let previous = ''
  let composing = false

  /**
   * Formats a model value for display.
   * @param {unknown} value Model value, raw or formatted depending on the mask output.
   * @returns {string} Text to show.
   */
  function render(value: unknown): string {
    const text = value === null || value === undefined ? '' : String(value)
    const current = toValue(mask)
    if (!current) return text
    const raw = current.output === 'raw' ? text : current.extract(text)
    return current.format(raw) ?? text
  }

  /**
   * Writes a model value into the input.
   * @param {unknown} value Model value.
   * @returns {void}
   */
  function sync(value: unknown): void {
    previous = render(value)
    if (input.value) input.value.value = previous
  }

  /**
   * Moves the caret, ignoring input types that do not support selections.
   * @param {HTMLInputElement} element Input element.
   * @param {number} position Caret position.
   * @returns {void}
   */
  function moveCaret(element: HTMLInputElement, position: number): void {
    try {
      element.setSelectionRange(position, position)
    } catch {
      return
    }
  }

  /**
   * Formats the input after an edit.
   * @param {Event} event Input event.
   * @returns {MaskedValue | null} New value, or null when there is no mask, the text is being composed or the edit was rejected.
   */
  function handleInput(event: Event): MaskedValue | null {
    const current = toValue(mask)
    const element = input.value
    if (!current || !element || composing) return null

    const text = element.value
    const caret = element.selectionStart ?? text.length
    const inputType = (event as InputEvent).inputType ?? ''
    const raw = [...current.extract(text)]
    let count = current.extract(text.slice(0, caret)).length

    const removedSeparator =
      raw.join('') === current.extract(previous) && text.length < previous.length
    if (removedSeparator && inputType === 'deleteContentBackward' && count > 0) {
      raw.splice(count - 1, 1)
      count -= 1
    } else if (removedSeparator && inputType === 'deleteContentForward') {
      raw.splice(count, 1)
    }

    const formatted = current.format(raw.join(''))
    if (formatted === null) {
      const position = Math.max(0, caret - (text.length - previous.length))
      element.value = previous
      moveCaret(element, position)
      return null
    }

    element.value = formatted
    previous = formatted
    moveCaret(element, caretPosition(current, formatted, count))
    return { raw: current.extract(formatted), formatted }
  }

  return {
    render,
    sync,
    handleInput,
    /**
     * Pauses formatting while an input method composes characters.
     * @returns {void}
     */
    onCompositionStart: (): void => {
      composing = true
    },
    /**
     * Formats the text an input method finished composing.
     * @param {Event} event Composition end event.
     * @returns {MaskedValue | null} New value, or null when the edit was rejected.
     */
    onCompositionEnd: (event: Event): MaskedValue | null => {
      composing = false
      return handleInput(event)
    },
  }
}
