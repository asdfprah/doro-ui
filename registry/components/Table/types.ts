import type { HTMLAttributes, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'vue'

export type TableSize = 'sm' | 'md' | 'lg'

export type TableSection = 'head' | 'body' | 'foot'

/**
 * Props of the Table component. Native table attributes such as `aria-label` are passed to the
 * `<table>` element.
 * @property {TableSize} [size] Padding of the cells; `md` by default.
 * @property {boolean} [stickyHeader] Keeps the header cells in view while the content scrolls; give the container a height with `containerClass`.
 * @property {HTMLAttributes['class']} [containerClass] Extra classes for the scrolling container around the table, such as a maximum height.
 * @property {HTMLAttributes['class']} [class] Extra classes for the `<table>`; they win over conflicting default classes.
 */
export interface TableProps extends /* @vue-ignore */ TableHTMLAttributes {
  size?: TableSize
  stickyHeader?: boolean
  containerClass?: HTMLAttributes['class']
  class?: HTMLAttributes['class']
}

/**
 * Props of the Table.Caption, Table.Head, Table.Body, Table.Foot and Table.Row components.
 * Native attributes are passed to their element.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface TablePartProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Props of the Table.Header component. Native attributes such as `colspan` are passed to the
 * `<th>`; `scope` is `col` in Table.Head and `row` elsewhere unless set.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface TableHeaderProps extends /* @vue-ignore */ ThHTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Props of the Table.Data component. Native attributes such as `colspan` are passed to the
 * `<td>`.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface TableDataProps extends /* @vue-ignore */ TdHTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Slots of the Table component and its parts.
 * @property {() => unknown} [default] Content of the element: the parts of the table, its rows or the content of a cell.
 */
export interface TableSlots {
  default?: () => unknown
}

/**
 * Values a table shares with its parts.
 * @property {TableSize} size Padding of the cells.
 * @property {boolean} stickyHeader Whether the header cells stay in view while scrolling.
 */
export interface TableContext {
  size: TableSize
  stickyHeader: boolean
}
