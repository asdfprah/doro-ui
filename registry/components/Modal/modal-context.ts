import { inject, type InjectionKey } from 'vue'
import type { ModalContext } from './types'

export const modalKey: InjectionKey<ModalContext> = Symbol('Modal')

/**
 * Reads the context of the modal that contains the calling section.
 * @param {string} component Name of the calling component, for the error message.
 * @returns {ModalContext} Modal context.
 * @throws {Error} When the section is not inside a Modal.
 */
export function useModalContext(component: string): ModalContext {
  const context = inject(modalKey, null)
  if (!context) {
    throw new Error(`${component} must be used inside a Modal.`)
  }
  return context
}
