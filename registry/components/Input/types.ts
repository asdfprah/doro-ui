import type { HTMLAttributes, InputHTMLAttributes } from 'vue'
import type { Mask } from '@doro/lib/mask'

export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'

export type InputSize = 'sm' | 'md' | 'lg'

/**
 * Values `v-model` accepts: text for the text types and `number | null` for `type="number"` or
 * the `.number` modifier. The component takes the exact type from the bound value.
 */
export type InputModel = string | number | null

type NativeInputAttributes = Omit<
  InputHTMLAttributes,
  'type' | 'value' | 'size' | 'checked' | 'autocomplete'
> & { autocomplete?: string }

/**
 * Props of the Input component, besides `v-model`, which supports the `.trim` and `.number`
 * modifiers. Native input attributes such as `placeholder`, `name`, `autocomplete` or
 * `inputmode` are passed to the `<input>` element; `class` goes to the root element.
 * @property {InputType} [type] Kind of value; `text` by default. With a mask, `number` and `email` render as `text`.
 * @property {InputSize} [size] Height, padding and text size; `md` by default.
 * @property {Mask} [mask] Formats the text as the user types; `v-model` receives the raw or formatted value as the mask defines.
 * @property {boolean} [disabled] Disables the input natively.
 * @property {boolean} [readonly] Makes the input read-only natively.
 * @property {HTMLAttributes['class']} [class] Extra classes for the root element; they win over conflicting default classes.
 */
export interface InputProps extends /* @vue-ignore */ NativeInputAttributes {
  type?: InputType
  size?: InputSize
  mask?: Mask
  disabled?: boolean
  readonly?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Input component.
 * @property {() => unknown} [prefix] Content before the text, such as an icon, a currency symbol or a button.
 * @property {() => unknown} [suffix] Content after the text, such as a unit, a clear button or a password toggle.
 */
export interface InputSlots {
  prefix?: () => unknown
  suffix?: () => unknown
}
