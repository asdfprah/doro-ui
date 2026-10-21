import type { AnchorHTMLAttributes, HTMLAttributes } from 'vue'
import type { ButtonColor, ButtonSize, ButtonVariant } from '@doro/components/Button/types'

export type LinkColor = ButtonColor

export type LinkUnderline = 'always' | 'hover' | 'none'

export type LinkAppearance = 'link' | 'button'

/** Route accepted by the `to` prop: a path or a route location object of Vue Router. */
export type LinkRoute = string | Record<string, unknown>

/**
 * Props of the Link component. Native anchor attributes such as `download` or `aria-label` are
 * passed to the `<a>` element.
 * @property {string} [href] URL to navigate to.
 * @property {LinkRoute} [to] Route for Vue Router; renders the app's `RouterLink`, or a plain link to the path when the app has no router.
 * @property {boolean} [external] Opens the URL in a new tab, safely, with an icon and a text for screen readers.
 * @property {boolean} [disabled] Removes the URL and marks the link as disabled.
 * @property {LinkColor} [color] Theme color; `primary` by default.
 * @property {LinkUnderline} [underline] When the text is underlined; `always` by default.
 * @property {LinkAppearance} [appearance] `button` gives the link the look of a Button; `link` by default.
 * @property {ButtonVariant} [variant] Button variant when `appearance` is `button`; `solid` by default.
 * @property {ButtonSize} [size] Button size when `appearance` is `button`; `md` by default.
 * @property {string} [newTabLabel] Text read by screen readers on external links; `(opens in a new tab)` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface LinkProps extends /* @vue-ignore */ Omit<AnchorHTMLAttributes, 'href'> {
  href?: string
  to?: LinkRoute
  external?: boolean
  disabled?: boolean
  color?: LinkColor
  underline?: LinkUnderline
  appearance?: LinkAppearance
  variant?: ButtonVariant
  size?: ButtonSize
  newTabLabel?: string
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Link component.
 * @property {() => unknown} [default] Link content.
 */
export interface LinkSlots {
  default?: () => unknown
}
