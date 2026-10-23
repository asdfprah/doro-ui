import type { ButtonHTMLAttributes, HTMLAttributes } from 'vue'

export type ButtonColor = 'primary' | 'secondary' | 'accent' | 'danger' | 'success' | 'neutral'

export type ButtonVariant = 'solid' | 'outline' | 'soft' | 'ghost'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

/**
 * Props of the Button component. Native button attributes such as `aria-label` or `form` are
 * also accepted and passed to the `<button>` element.
 * @property {ButtonColor} [color] Theme color; defaults to the group's color or `primary`.
 * @property {ButtonVariant} [variant] Visual style; defaults to the group's variant or `solid`.
 * @property {ButtonSize} [size] Height and padding; `icon` makes a square button. Defaults to the group's size or `md`.
 * @property {'button' | 'submit' | 'reset'} [type] Native button type; `button` by default.
 * @property {boolean} [disabled] Disables the button natively.
 * @property {boolean} [loading] Shows a spinner next to the content and ignores clicks without losing the focus.
 * @property {string} [loadingLabel] Text read by screen readers while loading; `Loading` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface ButtonProps extends /* @vue-ignore */ ButtonHTMLAttributes {
  color?: ButtonColor
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  loadingLabel?: string
  class?: HTMLAttributes['class']
}

/**
 * Events of the Button component.
 * @property {[event: MouseEvent]} click Emitted when the button is pressed while enabled and not loading.
 */
export interface ButtonEmits {
  click: [event: MouseEvent]
}

/**
 * Slots of the Button component.
 * @property {() => unknown} [default] Button content.
 * @property {() => unknown} [leading] Content before the text, usually an icon; replaced by the spinner while loading.
 * @property {() => unknown} [trailing] Content after the text, usually an icon.
 */
export interface ButtonSlots {
  default?: () => unknown
  leading?: () => unknown
  trailing?: () => unknown
}

/**
 * Values a parent, such as a button group, shares with the buttons inside it.
 * @property {ButtonColor} [color] Color for the buttons that do not set one.
 * @property {ButtonVariant} [variant] Variant for the buttons that do not set one.
 * @property {ButtonSize} [size] Size for the buttons that do not set one.
 */
export interface ButtonDefaults {
  color?: ButtonColor
  variant?: ButtonVariant
  size?: ButtonSize
}
