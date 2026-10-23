import type { HTMLAttributes, TextareaHTMLAttributes } from 'vue'

export type TextareaSize = 'sm' | 'md' | 'lg'

/**
 * Props of the Textarea component, besides `v-model`, which binds the text and supports the
 * `.trim` modifier. Native textarea attributes such as `placeholder`, `rows`, `maxlength` or
 * `name` are passed to the `<textarea>` element.
 * @property {TextareaSize} [size] Padding and text size; `md` by default.
 * @property {boolean} [autosize] Grows and shrinks with the content between `minRows` and `maxRows` instead of using `rows`.
 * @property {number} [minRows] Smallest height in rows when `autosize` is on; `2` by default.
 * @property {number} [maxRows] Largest height in rows when `autosize` is on; beyond it the textarea scrolls.
 * @property {boolean} [disabled] Disables the textarea natively.
 * @property {boolean} [readonly] Makes the textarea read-only natively.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface TextareaProps extends /* @vue-ignore */ Omit<TextareaHTMLAttributes, 'value'> {
  size?: TextareaSize
  autosize?: boolean
  minRows?: number
  maxRows?: number
  disabled?: boolean
  readonly?: boolean
  class?: HTMLAttributes['class']
}
