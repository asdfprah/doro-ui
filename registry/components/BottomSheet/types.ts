import type { DialogHTMLAttributes, HTMLAttributes } from 'vue'
import type { DialogCloseReason } from '@doro/composables/useDialog'

export type BottomSheetCloseReason = DialogCloseReason

/**
 * Props of the BottomSheet component, besides `v-model:open`, which shows and hides it. Native
 * attributes such as `aria-label` are passed to the `<dialog>` element; `open` and the native
 * `close` and `cancel` events are handled by the component.
 * @property {boolean} [modal] Shows a backdrop, makes the page inert and locks its scroll; `true` by default. A non-modal sheet stays over a page that remains usable.
 * @property {boolean} [draggable] Lets the user dismiss the sheet by dragging its handle or header down; `true` by default.
 * @property {boolean} [closeOnBackdrop] Closes on backdrop clicks when modal; `true` by default.
 * @property {boolean} [closeOnEscape] Closes with Escape, in non-modal sheets only while the focus is inside; `true` by default.
 * @property {string} [closeLabel] Text read by screen readers for the close button; `Close` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the sheet; they win over conflicting default classes.
 */
export interface BottomSheetProps extends /* @vue-ignore */ Omit<
  DialogHTMLAttributes,
  'open' | 'onClose' | 'onCancel'
> {
  modal?: boolean
  draggable?: boolean
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  closeLabel?: string
  class?: HTMLAttributes['class']
}

/**
 * Events of the BottomSheet component.
 * @property {[reason: BottomSheetCloseReason]} close Emitted when the user closes the sheet, with how they did it.
 * @property {[]} closed Emitted once the closing animation ended and the content was unmounted, however it was closed.
 */
export interface BottomSheetEmits {
  close: [reason: BottomSheetCloseReason]
  closed: []
}

/**
 * Slots of the BottomSheet component.
 * @property {() => unknown} [default] Sheet content, usually `BottomSheet.Header`, `BottomSheet.Body` and `BottomSheet.Footer`.
 */
export interface BottomSheetSlots {
  default?: () => unknown
}

/**
 * Props of the BottomSheet.Header component.
 * @property {boolean} [closable] Shows the close button; `true` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface BottomSheetHeaderProps extends /* @vue-ignore */ HTMLAttributes {
  closable?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Props of the BottomSheet.Body and BottomSheet.Footer components.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface BottomSheetSectionProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Slots of the BottomSheet.Header, BottomSheet.Body and BottomSheet.Footer components.
 * @property {() => unknown} [default] Section content; the header content names the sheet.
 */
export interface BottomSheetSectionSlots {
  default?: () => unknown
}
