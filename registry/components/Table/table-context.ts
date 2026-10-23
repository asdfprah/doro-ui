import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { TableContext, TableSection } from './types'

export const tableKey: InjectionKey<ComputedRef<TableContext>> = Symbol('Table')

export const tableSectionKey: InjectionKey<TableSection> = Symbol('TableSection')

/**
 * Reads the context of the table that contains the calling part.
 * @param {string} component Name of the calling part, for the error message.
 * @returns {ComputedRef<TableContext>} Table context.
 * @throws {Error} When the part is not inside a Table.
 */
export function useTableContext(component: string): ComputedRef<TableContext> {
  const context = inject(tableKey, null)
  if (!context) {
    throw new Error(`${component} must be used inside a Table.`)
  }
  return context
}

/**
 * Reads the section (head, body or foot) that contains the calling cell.
 * @returns {TableSection} Section of the cell; `body` when it is directly inside the table.
 */
export function useTableSection(): TableSection {
  return inject(tableSectionKey, 'body')
}
