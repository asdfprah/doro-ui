import type { HTMLAttributes } from 'vue'
import type { ButtonColor } from '@doro/components/Button/types'

export type PaginationSize = 'sm' | 'md' | 'lg'

/**
 * Props of the Pagination component, besides `v-model:page`, which holds the current page from 1.
 * Native attributes are passed to the `<nav>` element.
 * @property {number} [total] Number of items, used with `pageSize` to count the pages.
 * @property {number} [pageSize] Items per page; `10` by default.
 * @property {number} [pageCount] Number of pages; takes precedence over `total` and `pageSize`.
 * @property {number} [siblings] Pages shown on each side of the current one; `1` by default.
 * @property {number} [boundaries] Pages always shown at each end; `1` by default.
 * @property {boolean} [showArrows] Shows the previous and next buttons; `true` by default.
 * @property {boolean} [showEdges] Shows the first and last page buttons; `true` by default.
 * @property {ButtonColor} [color] Color of the current page; `primary` by default.
 * @property {PaginationSize} [size] Button size; `md` by default.
 * @property {boolean} [disabled] Disables every control.
 * @property {(page: number) => string} [getHref] Renders pages as links to these URLs; plain clicks still update the model, while modified clicks open the URL as usual.
 * @property {string} [label] Name of the navigation for screen readers; `Pagination` by default.
 * @property {string} [previousLabel] Text of the previous button for screen readers; `Previous page` by default.
 * @property {string} [nextLabel] Text of the next button for screen readers; `Next page` by default.
 * @property {string} [firstLabel] Text of the first page button for screen readers; `First page` by default.
 * @property {string} [lastLabel] Text of the last page button for screen readers; `Last page` by default.
 * @property {(page: number) => string} [pageLabel] Text of each page for screen readers; `Page N` by default.
 * @property {(page: number, pageCount: number) => string} [compactLabel] Text of the compact view used in narrow containers; `Page N of M` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the navigation; they win over conflicting default classes.
 */
export interface PaginationProps extends /* @vue-ignore */ HTMLAttributes {
  total?: number
  pageSize?: number
  pageCount?: number
  siblings?: number
  boundaries?: number
  showArrows?: boolean
  showEdges?: boolean
  color?: ButtonColor
  size?: PaginationSize
  disabled?: boolean
  getHref?: (page: number) => string
  label?: string
  previousLabel?: string
  nextLabel?: string
  firstLabel?: string
  lastLabel?: string
  pageLabel?: (page: number) => string
  compactLabel?: (page: number, pageCount: number) => string
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Pagination component.
 * @property {() => unknown} [first] Icon of the first page button.
 * @property {() => unknown} [previous] Icon of the previous button.
 * @property {() => unknown} [next] Icon of the next button.
 * @property {() => unknown} [last] Icon of the last page button.
 */
export interface PaginationSlots {
  first?: () => unknown
  previous?: () => unknown
  next?: () => unknown
  last?: () => unknown
}
