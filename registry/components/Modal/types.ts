import type { ComputedRef, DialogHTMLAttributes, HTMLAttributes } from 'vue'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export type ModalCloseReason = 'escape' | 'backdrop' | 'button'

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
 * @property {[reason: ModalCloseReason]} close Emitted when the user closes the modal, with how they did it.
 */
export interface ModalEmits {
  close: [reason: ModalCloseReason]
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

/**
 * Values and actions a modal shares with its sections.
 * @property {string} titleId Id of the header content, which names the modal.
 * @property {ComputedRef<string>} closeLabel Text of the close button.
 * @property {() => void} close Closes the modal as if the close button was pressed.
 * @property {(present: boolean) => void} setHasHeader Tells the modal whether a header names it.
 */
export interface ModalContext {
  titleId: string
  closeLabel: ComputedRef<string>
  close: () => void
  setHasHeader: (present: boolean) => void
}
