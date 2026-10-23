import type { HTMLAttributes } from 'vue'
import type { CheckboxColor, CheckboxSize } from '@doro/components/Checkbox/types'

export type CheckboxGroupOrientation = 'vertical' | 'horizontal'

/**
 * Props of the CheckboxGroup component, besides `v-model`, which binds the array of checked
 * values and takes its item type from it. Native attributes such as `aria-label` are passed to
 * the group element.
 * @property {string} [name] Form name for every checkbox of the group.
 * @property {CheckboxColor} [color] Color for the checkboxes that do not set one.
 * @property {CheckboxSize} [size] Size for the checkboxes that do not set one.
 * @property {boolean} [disabled] Disables every checkbox of the group.
 * @property {CheckboxGroupOrientation} [orientation] Direction in which the checkboxes are laid out; `vertical` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface CheckboxGroupProps extends /* @vue-ignore */ HTMLAttributes {
  name?: string
  color?: CheckboxColor
  size?: CheckboxSize
  disabled?: boolean
  orientation?: CheckboxGroupOrientation
  class?: HTMLAttributes['class']
}

/**
 * Slots of the CheckboxGroup component.
 * @property {() => unknown} [default] Checkboxes of the group, each with its own `value`.
 */
export interface CheckboxGroupSlots {
  default?: () => unknown
}
