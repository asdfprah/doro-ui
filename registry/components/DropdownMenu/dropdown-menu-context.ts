import { inject, type InjectionKey } from 'vue'
import type { DropdownMenuContext } from './types'

export const dropdownMenuKey: InjectionKey<DropdownMenuContext> = Symbol('DropdownMenu')

/**
 * Reads the context of the dropdown menu that contains the calling part.
 * @param {string} component Name of the calling part, for the error message.
 * @returns {DropdownMenuContext} Menu context.
 * @throws {Error} When the part is not inside a DropdownMenu.
 */
export function useDropdownMenuContext(component: string): DropdownMenuContext {
  const context = inject(dropdownMenuKey, null)
  if (!context) {
    throw new Error(`${component} must be used inside a DropdownMenu.`)
  }
  return context
}
