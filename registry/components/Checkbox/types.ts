import type { HTMLAttributes, InputHTMLAttributes } from 'vue'

export type CheckboxColor = 'primary' | 'secondary' | 'accent' | 'danger' | 'success' | 'neutral'

export type CheckboxSize = 'sm' | 'md' | 'lg'

/**
 * Values `v-model` accepts: the checked state, or the list of selected values when several
 * checkboxes share one array. The component takes the exact type from the bound value.
 */
export type CheckboxModel = boolean | unknown[]

/**
 * Props of the Checkbox component, besides `v-model`. Native input attributes such as `name`,
 * `id` or `aria-label` are passed to the `<input>` element; `class` goes to the root element.
 * The checkbox sets `type` and `checked` itself and does not use `autocomplete`.
 * @property {unknown} [value] Value added to the array model when checked; also sent with the form.
 * @property {boolean} [indeterminate] Shows a dash and announces the mixed state, e.g. for a "select all" checkbox.
 * @property {CheckboxColor} [color] Color of the checked box; defaults to the group's color or `primary`.
 * @property {CheckboxSize} [size] Box and text size; defaults to the group's size or `md`.
 * @property {boolean} [disabled] Disables the checkbox natively.
 * @property {HTMLAttributes['class']} [class] Extra classes for the root element; they win over conflicting default classes.
 */
export interface CheckboxProps extends /* @vue-ignore */ Omit<
  InputHTMLAttributes,
  'autocomplete' | 'type' | 'checked'
> {
  value?: unknown
  indeterminate?: boolean
  color?: CheckboxColor
  size?: CheckboxSize
  disabled?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Checkbox component.
 * @property {() => unknown} [default] Text next to the box; clicking it toggles the checkbox.
 */
export interface CheckboxSlots {
  default?: () => unknown
}

/**
 * Values and actions a checkbox group shares with the checkboxes inside it.
 * @property {(value: unknown) => boolean} isSelected Tells whether a value is in the group selection.
 * @property {(value: unknown, checked: boolean) => void} setSelected Adds or removes a value from the group selection.
 * @property {string | undefined} name Form name for every checkbox of the group.
 * @property {CheckboxColor | undefined} color Color for the checkboxes that do not set one.
 * @property {CheckboxSize | undefined} size Size for the checkboxes that do not set one.
 * @property {boolean} disabled Whether the whole group is disabled.
 * @property {boolean} invalid Whether the group shows an error.
 * @property {string | undefined} describedBy Ids of the texts that describe the group.
 */
export interface CheckboxGroupContext {
  isSelected: (value: unknown) => boolean
  setSelected: (value: unknown, checked: boolean) => void
  name: string | undefined
  color: CheckboxColor | undefined
  size: CheckboxSize | undefined
  disabled: boolean
  invalid: boolean
  describedBy: string | undefined
}
