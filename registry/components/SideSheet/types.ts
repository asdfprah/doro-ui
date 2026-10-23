import type { DialogHTMLAttributes, HTMLAttributes } from 'vue'
import type { DialogCloseReason } from '@doro/composables/useDialog'

export type SideSheetSide = 'start' | 'end'

export type SideSheetWidthPreset = 'sm' | 'md' | 'lg' | 'xl' | 'full'

/** A width preset or any CSS length, such as `420px`, `40vw` or `calc(100% - 4rem)`. */
export type SideSheetWidth = SideSheetWidthPreset | (string & {})

export type SideSheetCloseReason = Exclude<DialogCloseReason, 'drag'>

/**
 * Props of the SideSheet component, besides `v-model:open`, which shows and hides it. Native
 * attributes such as `aria-label` are passed to the `<dialog>` element; `open` and the native
 * `close` and `cancel` events are handled by the component.
 * @property {SideSheetSide} [side] Edge the sheet slides from; `start` by default (left, or right in right-to-left languages).
 * @property {SideSheetWidth} [width] Preset or CSS length; `md` by default. Except `full`, it always leaves a strip of page visible on small screens.
 * @property {boolean} [modal] Shows a backdrop, makes the page inert and locks its scroll; `true` by default. A non-modal sheet floats over a page that stays usable.
 * @property {boolean} [closeOnBackdrop] Closes on backdrop clicks when modal; `true` by default.
 * @property {boolean} [closeOnEscape] Closes with Escape, in non-modal sheets only while the focus is inside; `true` by default.
 * @property {string} [closeLabel] Text read by screen readers for the close button; `Close` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the sheet; they win over conflicting default classes.
 */
export interface SideSheetProps extends /* @vue-ignore */ Omit<
  DialogHTMLAttributes,
  'open' | 'onClose' | 'onCancel'
> {
  side?: SideSheetSide
  width?: SideSheetWidth
  modal?: boolean
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  closeLabel?: string
  class?: HTMLAttributes['class']
}

/**
 * Events of the SideSheet component.
 * @property {[]} closed Emitted once the closing animation ended and the content was unmounted, however it was closed.
 * @property {[reason: SideSheetCloseReason]} close Emitted when the user closes the sheet, with how they did it.
 */
export interface SideSheetEmits {
  close: [reason: SideSheetCloseReason]
  closed: []
}

/**
 * Slots of the SideSheet component.
 * @property {() => unknown} [default] Sheet content, usually `SideSheet.Header`, `SideSheet.Body` and `SideSheet.Footer`.
 */
export interface SideSheetSlots {
  default?: () => unknown
}

/**
 * Props of the SideSheet.Header component.
 * @property {boolean} [closable] Shows the close button; `true` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface SideSheetHeaderProps extends /* @vue-ignore */ HTMLAttributes {
  closable?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Props of the SideSheet.Body and SideSheet.Footer components.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface SideSheetSectionProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Slots of the SideSheet.Header, SideSheet.Body and SideSheet.Footer components.
 * @property {() => unknown} [default] Section content; the header content names the sheet.
 */
export interface SideSheetSectionSlots {
  default?: () => unknown
}
