import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, type VNode } from 'vue'
import { Table } from './index'

/**
 * Mounts a table with a caption, a header row, two body rows and a footer row.
 * @param {Record<string, unknown>} [props] Table props and attributes.
 * @returns {ReturnType<typeof mount>} Mounted table.
 */
function mountTable(props: Record<string, unknown> = {}): ReturnType<typeof mount> {
  return mount(Table, {
    props,
    slots: {
      /**
       * Renders the parts of the table.
       * @returns {VNode[]} Parts.
       */
      default: (): VNode[] => [
        h(Table.Caption, () => 'Invoices'),
        h(Table.Head, () =>
          h(Table.Row, () => [h(Table.Header, () => 'Number'), h(Table.Header, () => 'Amount')]),
        ),
        h(Table.Body, () => [
          h(Table.Row, () => [h(Table.Header, () => 'INV-1'), h(Table.Data, () => '$10')]),
          h(Table.Row, () => [h(Table.Header, () => 'INV-2'), h(Table.Data, () => '$20')]),
        ]),
        h(Table.Foot, () =>
          h(Table.Row, () => [h(Table.Header, () => 'Total'), h(Table.Data, () => '$30')]),
        ),
      ],
    },
  })
}

describe('Table', () => {
  it('renders the native table structure from the slots', () => {
    const wrapper = mountTable()
    const table = wrapper.get('table')
    expect(table.get('caption').text()).toBe('Invoices')
    expect(table.findAll('thead > tr > th')).toHaveLength(2)
    expect(table.findAll('tbody > tr')).toHaveLength(2)
    expect(table.get('tfoot > tr > td').text()).toBe('$30')
  })

  it('wraps the table in a scrolling container and passes attributes to the table', () => {
    const wrapper = mountTable({
      'aria-label': 'Invoices',
      class: 'min-w-[40rem]',
      containerClass: 'max-h-96',
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['overflow-auto', 'contain-inline-size', 'max-h-96']),
    )
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    const table = wrapper.get('table')
    expect(table.attributes('aria-label')).toBe('Invoices')
    expect(table.classes()).toContain('min-w-[40rem]')
  })

  it('scopes header cells to their column in the head and to their row elsewhere', () => {
    const wrapper = mountTable()
    expect(wrapper.get('thead th').attributes('scope')).toBe('col')
    expect(wrapper.get('tbody th').attributes('scope')).toBe('row')
    expect(wrapper.get('tfoot th').attributes('scope')).toBe('row')
  })

  it('lets a scope attribute replace the default', () => {
    const wrapper = mount(Table, {
      slots: {
        /**
         * Renders a header cell that spans a column group.
         * @returns {VNode} Head.
         */
        default: (): VNode =>
          h(Table.Head, () =>
            h(Table.Row, () => h(Table.Header, { scope: 'colgroup', colspan: 2 }, () => 'Q1')),
          ),
      },
    })
    const th = wrapper.get('th')
    expect(th.attributes('scope')).toBe('colgroup')
    expect(th.attributes('colspan')).toBe('2')
  })

  it('styles the cells by section', () => {
    const wrapper = mountTable()
    expect(wrapper.get('thead th').classes()).toEqual(
      expect.arrayContaining(['bg-muted', 'text-muted-foreground', 'border-b']),
    )
    expect(wrapper.get('tbody td').classes()).toEqual(
      expect.arrayContaining(['border-b', '[tr:last-child>&]:border-b-0']),
    )
    expect(wrapper.get('tfoot td').classes()).toEqual(
      expect.arrayContaining(['border-t', 'font-medium']),
    )
  })

  it('applies the size to every cell', () => {
    const wrapper = mountTable({ size: 'sm' })
    for (const cell of wrapper.findAll('th, td')) {
      expect(cell.classes()).toEqual(expect.arrayContaining(['px-3', 'py-1.5']))
    }
    expect(mountTable().get('td').classes()).toEqual(expect.arrayContaining(['px-4', 'py-2.5']))
  })

  it('keeps the header cells in view with stickyHeader', () => {
    const wrapper = mountTable({ stickyHeader: true })
    expect(wrapper.get('thead th').classes()).toEqual(expect.arrayContaining(['sticky', 'top-0']))
    expect(wrapper.get('tbody th').classes()).not.toContain('sticky')
    expect(mountTable().get('thead th').classes()).not.toContain('sticky')
  })

  it('lets extra classes win over the default ones', () => {
    const wrapper = mount(Table, {
      slots: {
        /**
         * Renders a body row with custom classes.
         * @returns {VNode} Body.
         */
        default: (): VNode =>
          h(Table.Body, { class: 'text-xs' }, () =>
            h(Table.Row, { class: 'hover:bg-muted' }, () =>
              h(Table.Data, { class: 'px-0 text-right' }, () => '1'),
            ),
          ),
      },
    })
    expect(wrapper.get('tbody').classes()).toContain('text-xs')
    expect(wrapper.get('tr').classes()).toContain('hover:bg-muted')
    const td = wrapper.get('td')
    expect(td.classes()).toEqual(expect.arrayContaining(['px-0', 'text-right']))
    expect(td.classes()).not.toContain('px-4')
  })

  it('exposes its parts with dot notation', () => {
    expect(Object.keys(Table)).toEqual(
      expect.arrayContaining(['Caption', 'Head', 'Body', 'Foot', 'Row', 'Header', 'Data']),
    )
  })

  it('cannot use its parts outside a Table', () => {
    expect(() => mount(Table.Row)).toThrow('Table.Row must be used inside a Table.')
    expect(() => mount(Table.Data)).toThrow('Table.Data must be used inside a Table.')
  })
})
