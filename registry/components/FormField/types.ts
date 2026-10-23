import type { HTMLAttributes } from 'vue'

/**
 * Props of the FormField component. Native attributes are also accepted and passed to the root
 * element.
 * @property {string | null} [label] Field label; nothing is rendered when it is empty or null.
 * @property {string | null} [description] Help text shown below the control.
 * @property {string | null} [error] Error message; when present the control is marked as invalid.
 * @property {boolean} [required] Marks the control as required and shows an indicator next to the label.
 * @property {boolean} [disabled] Disables the control inside the field.
 * @property {string} [id] Id for the control; generated when omitted.
 * @property {HTMLAttributes['class']} [class] Extra classes for the root element; they win over conflicting default classes.
 */
export interface FormFieldProps extends /* @vue-ignore */ HTMLAttributes {
  label?: string | null
  description?: string | null
  error?: string | null
  required?: boolean
  disabled?: boolean
  id?: string
  class?: HTMLAttributes['class']
}

/**
 * Slots of the FormField component.
 * @property {() => unknown} [default] The control: a checkbox, an input, a group of controls, etc.
 */
export interface FormFieldSlots {
  default?: () => unknown
}
