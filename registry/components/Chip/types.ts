import type { HTMLAttributes } from 'vue'

export type ChipColor = 'primary' | 'secondary' | 'accent' | 'danger' | 'success' | 'neutral'

export type ChipVariant = 'solid' | 'soft' | 'outline'

export type ChipSize = 'sm' | 'md' | 'lg'

/**
 * Props of the Chip component. Native attributes are also accepted and passed to the root element.
 * @property {ChipColor} [color] Theme color; `neutral` by default.
 * @property {ChipVariant} [variant] Visual style; `soft` by default.
 * @property {ChipSize} [size] Height, padding and text size; `md` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface ChipProps extends /* @vue-ignore */ HTMLAttributes {
  color?: ChipColor
  variant?: ChipVariant
  size?: ChipSize
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Chip component.
 * @property {() => unknown} [default] Chip content: text, optionally with icons or an action, spaced evenly.
 */
export interface ChipSlots {
  default?: () => unknown
}
