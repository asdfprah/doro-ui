import { inject, provide, type ComputedRef, type InjectionKey } from 'vue'

/**
 * State a form field shares with the control inside it.
 * @property {string} controlId Id the control element must use so the field label points to it.
 * @property {string | undefined} labelId Id of the field label, or undefined when the field has no label.
 * @property {string | undefined} describedBy Ids of the description and error, for `aria-describedby`.
 * @property {boolean} invalid Whether the field shows an error.
 * @property {boolean} disabled Whether the field disables its control.
 * @property {boolean} required Whether the field is required.
 */
export interface FormFieldState {
  controlId: string
  labelId: string | undefined
  describedBy: string | undefined
  invalid: boolean
  disabled: boolean
  required: boolean
}

/**
 * Context provided by a form field.
 * @property {ComputedRef<FormFieldState>} state Current field state.
 * @property {() => void} markAsGroup Tells the field its control is a group of controls, so the label names it through `aria-labelledby` instead of `for`.
 */
export interface FormFieldContext {
  state: ComputedRef<FormFieldState>
  markAsGroup: () => void
}

export const formFieldKey: InjectionKey<FormFieldContext> = Symbol('FormField')

/**
 * Makes a form field context available to the controls rendered inside the calling component.
 * @param {FormFieldContext} context Field context.
 * @returns {void}
 */
export function provideFormField(context: FormFieldContext): void {
  provide(formFieldKey, context)
}

/**
 * Reads the context of the form field that contains the calling control.
 * @returns {FormFieldContext | null} Field context, or null when the control is not inside a form field.
 */
export function useFormField(): FormFieldContext | null {
  return inject(formFieldKey, null)
}
