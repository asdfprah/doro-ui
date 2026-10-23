import type { HTMLAttributes, InputHTMLAttributes } from 'vue'

export type RadioColor = 'primary' | 'secondary' | 'accent' | 'danger' | 'success' | 'neutral'

export type RadioSize = 'sm' | 'md' | 'lg'

export type RadioGroupOrientation = 'vertical' | 'horizontal'

/**
 * Props of the RadioGroup component, besides `v-model`, which is required and binds the value
 * of the selected radio; its type is taken from the bound value. Native attributes such as
 * `aria-label` are passed to the group element.
 * @property {string} [name] Form name shared by the radios; generated when omitted.
 * @property {RadioColor} [color] Color for the radios that do not set one.
 * @property {RadioSize} [size] Size for the radios that do not set one.
 * @property {boolean} [disabled] Disables every radio of the group.
 * @property {RadioGroupOrientation} [orientation] Direction in which the radios are laid out; `vertical` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface RadioGroupProps extends /* @vue-ignore */ HTMLAttributes {
  name?: string
  color?: RadioColor
  size?: RadioSize
  disabled?: boolean
  orientation?: RadioGroupOrientation
  class?: HTMLAttributes['class']
}

/**
 * Slots of the RadioGroup component.
 * @property {() => unknown} [default] Radios of the group, each with its own `value`.
 */
export interface RadioGroupSlots {
  default?: () => unknown
}

/**
 * Props of the RadioGroup.Item component. Native input attributes such as `id` or `aria-label` are passed
 * to the `<input>` element; `class` goes to the root element. The radio sets `type`, `name` and
 * `checked` itself and does not use `autocomplete`.
 * @property {unknown} value Value the group takes when this radio is selected.
 * @property {RadioColor} [color] Color of the selected radio; defaults to the group's color or `primary`.
 * @property {RadioSize} [size] Radio and text size; defaults to the group's size or `md`.
 * @property {boolean} [disabled] Disables this radio natively.
 * @property {HTMLAttributes['class']} [class] Extra classes for the root element; they win over conflicting default classes.
 */
export interface RadioGroupItemProps extends /* @vue-ignore */ Omit<
  InputHTMLAttributes,
  'autocomplete' | 'type' | 'name' | 'checked' | 'value'
> {
  value: unknown
  color?: RadioColor
  size?: RadioSize
  disabled?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Slots of the RadioGroup.Item component.
 * @property {() => unknown} [default] Text next to the radio; clicking it selects the radio.
 */
export interface RadioGroupItemSlots {
  default?: () => unknown
}

/**
 * Values and actions a radio group shares with its radios.
 * @property {string} name Form name shared by the radios.
 * @property {(value: unknown) => boolean} isSelected Tells whether a value is the selected one.
 * @property {(value: unknown) => Promise<void>} select Makes a value the selected one.
 * @property {RadioColor | undefined} color Color for the radios that do not set one.
 * @property {RadioSize | undefined} size Size for the radios that do not set one.
 * @property {boolean} disabled Whether the whole group is disabled.
 * @property {boolean} required Whether a selection is required.
 * @property {number} revision Increases after every selection attempt, so each radio can make its native input match the model again.
 */
export interface RadioGroupContext {
  name: string
  isSelected: (value: unknown) => boolean
  select: (value: unknown) => Promise<void>
  color: RadioColor | undefined
  size: RadioSize | undefined
  disabled: boolean
  required: boolean
  revision: number
}
