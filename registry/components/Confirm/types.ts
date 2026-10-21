import type { VNodeChild } from 'vue'
import type { ButtonColor } from '@doro/components/Button/types'
import type { InputType } from '@doro/components/Input/types'
import type { ModalSize } from '@doro/components/Modal/types'

export type DialogKind = 'alert' | 'confirm' | 'prompt'

export type DialogCancelReason = 'cancel' | 'escape' | 'backdrop'

/**
 * Options shared by alert, confirm and prompt.
 * @property {string} [title] Heading of the dialog, which also names it for screen readers.
 * @property {string} [message] Text below the heading.
 * @property {() => VNodeChild} [content] Custom content rendered below the message, e.g. a checkbox bound to a ref the caller reads afterwards.
 * @property {string} [confirmLabel] Text of the main button; defaults to the host's labels.
 * @property {ButtonColor} [color] Color of the main button; `danger` also moves the initial focus to Cancel.
 * @property {ModalSize} [size] Maximum width; `sm` by default.
 */
export interface DialogOptions {
  title?: string
  message?: string
  content?: () => VNodeChild
  confirmLabel?: string
  color?: ButtonColor
  size?: ModalSize
}

/**
 * Options of confirm.
 * @property {string} [cancelLabel] Text of the cancel button; defaults to the host's label.
 */
export interface ConfirmOptions extends DialogOptions {
  cancelLabel?: string
}

/**
 * Options of prompt.
 * @property {string} [label] Label of the text field.
 * @property {string} [placeholder] Placeholder of the text field.
 * @property {string} [defaultValue] Initial text.
 * @property {Exclude<InputType, 'number'>} [type] Kind of text; `text` by default.
 * @property {(value: string) => string | null | undefined} [validate] Returns an error message to keep the dialog open, or nothing when the value is valid.
 */
export interface PromptOptions extends ConfirmOptions {
  label?: string
  placeholder?: string
  defaultValue?: string
  type?: Exclude<InputType, 'number'>
  validate?: (value: string) => string | null | undefined
}

/**
 * A dialog waiting in the queue to be shown by the host.
 * @property {number} id Unique id.
 * @property {DialogKind} kind Kind of dialog.
 * @property {PromptOptions} options Options given by the caller.
 * @property {(value: string | undefined) => void} resolve Settles the call as accepted.
 * @property {(reason: DialogCancelReason) => void} cancel Settles the call as cancelled.
 */
export interface DialogRequest {
  id: number
  kind: DialogKind
  options: PromptOptions
  resolve: (value: string | undefined) => void
  cancel: (reason: DialogCancelReason) => void
}

/**
 * Props of the ConfirmHost component: default texts for every dialog it shows.
 * @property {string} [confirmLabel] Main button of confirm and prompt; `Confirm` by default.
 * @property {string} [cancelLabel] Cancel button of confirm and prompt; `Cancel` by default.
 * @property {string} [okLabel] Main button of alert; `OK` by default.
 */
export interface ConfirmHostProps {
  confirmLabel?: string
  cancelLabel?: string
  okLabel?: string
}
