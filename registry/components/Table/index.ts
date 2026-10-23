import TableRoot from './Table.vue'
import TableBody from './TableBody.vue'
import TableCaption from './TableCaption.vue'
import TableData from './TableData.vue'
import TableFoot from './TableFoot.vue'
import TableHead from './TableHead.vue'
import TableHeader from './TableHeader.vue'
import TableRow from './TableRow.vue'

export const Table = Object.assign(TableRoot, {
  Caption: TableCaption,
  Head: TableHead,
  Body: TableBody,
  Foot: TableFoot,
  Row: TableRow,
  Header: TableHeader,
  Data: TableData,
})

export { tableKey, tableSectionKey, useTableContext, useTableSection } from './table-context'
export { tableVariants } from './table.variants'
export type {
  TableContext,
  TableDataProps,
  TableHeaderProps,
  TablePartProps,
  TableProps,
  TableSection,
  TableSize,
  TableSlots,
} from './types'
