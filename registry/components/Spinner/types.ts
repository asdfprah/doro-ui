import type { HTMLAttributes } from 'vue'

export type SpinnerSize = 'sm' | 'md' | 'lg'

/**
 * Props of the Spinner component. Native attributes are also accepted and passed to the root
 * element.
 * @property {SpinnerSize} [size] Icon size; `md` by default.
 * @property {string} [label] Text read by screen readers; `Loading` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the root element; they win over conflicting default classes.
 */
export interface SpinnerProps extends /* @vue-ignore */ HTMLAttributes {
  size?: SpinnerSize
  label?: string
  class?: HTMLAttributes['class']
}
