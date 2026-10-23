import type { DialogHTMLAttributes, HTMLAttributes } from 'vue'
import type { DialogCloseReason } from '@doro/composables/useDialog'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export type ModalCloseReason = Exclude<DialogCloseReason, 'drag'>

/**
 * Props of the Modal component, besides `v-model:open`, which shows and hides it. Native
 * attributes such as `aria-label` or `aria-describedby` are passed to the `<dialog>` element;
 * `open` and the native `close` and `cancel` events are handled by the component.
 * @property {ModalSize} [size] Maximum width; `md` by default. On small screens it always leaves a small margin.
 * @property {boolean} [closeOnBackdrop] Closes when the user clicks outside the modal; `true` by default.
 * @property {boolean} [closeOnEscape] Closes when the user presses Escape; `true` by default.
 * @property {string} [closeLabel] Text read by screen readers for the close button; `Close` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the dialog; they win over conflicting default classes.
 */
export interface ModalProps extends /* @vue-ignore */ Omit<
  DialogHTMLAttributes,
  'open' | 'onClose' | 'onCancel'
> {
  size?: ModalSize
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  closeLabel?: string
  class?: HTMLAttributes['class']
}

/**
 * Events of the Modal component.
 * @property {[]} closed Emitted once the closing animation ended and the content was unmounted, however it was closed.
 * @property {[reason: ModalCloseReason]} close Emitted when the user closes the modal, with how they did it.
 */
export interface ModalEmits {
  close: [reason: ModalCloseReason]
  closed: []
}

/**
 * Slots of the Modal component.
 * @property {() => unknown} [default] Modal content, usually `Modal.Header`, `Modal.Body` and `Modal.Footer`.
 */
export interface ModalSlots {
  default?: () => unknown
}

/**
 * Props of the Modal.Header component.
 * @property {boolean} [closable] Shows the close button; `true` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface ModalHeaderProps extends /* @vue-ignore */ HTMLAttributes {
  closable?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Props of the Modal.Body and Modal.Footer components.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface ModalSectionProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Modal.Header, Modal.Body and Modal.Footer components.
 * @property {() => unknown} [default] Section content; the header content names the modal.
 */
export interface ModalSectionSlots {
  default?: () => unknown
}
