import type { HTMLAttributes, InputHTMLAttributes } from 'vue'

export type SwitchColor = 'primary' | 'secondary' | 'accent' | 'danger' | 'success' | 'neutral'

export type SwitchSize = 'sm' | 'md' | 'lg'

export type SwitchLabelPosition = 'start' | 'end'

/**
 * Props of the Switch component, besides `v-model`, which binds a boolean. Native input
 * attributes such as `name`, `id` or `aria-label` are passed to the `<input>` element; `class`
 * goes to the root element. The switch sets `type`, `role` and `checked` itself and does not use
 * `autocomplete`.
 * @property {SwitchColor} [color] Track color when on; `primary` by default.
 * @property {SwitchSize} [size] Track, thumb and text size; `md` by default.
 * @property {SwitchLabelPosition} [labelPosition] Side of the switch where the text goes; `end` by default.
 * @property {boolean} [disabled] Disables the switch natively.
 * @property {HTMLAttributes['class']} [class] Extra classes for the root element; they win over conflicting default classes.
 */
export interface SwitchProps extends /* @vue-ignore */ Omit<
  InputHTMLAttributes,
  'autocomplete' | 'type' | 'checked' | 'role'
> {
  color?: SwitchColor
  size?: SwitchSize
  labelPosition?: SwitchLabelPosition
  disabled?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Switch component.
 * @property {() => unknown} [default] Text next to the switch; clicking it toggles the switch.
 */
export interface SwitchSlots {
  default?: () => unknown
}
