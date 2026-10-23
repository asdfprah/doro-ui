import type { HTMLAttributes } from 'vue'
import type { ButtonColor, ButtonSize, ButtonVariant } from '@doro/components/Button/types'

export type ButtonGroupOrientation = 'horizontal' | 'vertical'

/**
 * Props of the ButtonGroup component. Native attributes such as `aria-label` are also accepted
 * and passed to the group element.
 * @property {ButtonColor} [color] Color for the buttons that do not set one.
 * @property {ButtonVariant} [variant] Variant for the buttons that do not set one.
 * @property {ButtonSize} [size] Size for the buttons that do not set one.
 * @property {ButtonGroupOrientation} [orientation] Direction in which the buttons are joined; `horizontal` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface ButtonGroupProps extends /* @vue-ignore */ HTMLAttributes {
  color?: ButtonColor
  variant?: ButtonVariant
  size?: ButtonSize
  orientation?: ButtonGroupOrientation
  class?: HTMLAttributes['class']
}

/**
 * Slots of the ButtonGroup component.
 * @property {() => unknown} [default] Buttons to join; they must be direct children of the group.
 */
export interface ButtonGroupSlots {
  default?: () => unknown
}
