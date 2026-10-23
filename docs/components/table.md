# Table

Native `<table>` with the theme's borders and muted header, sizes and an optional sticky header.
Every part renders its native element and shows its slot.

```sh
npx doro-ui add table
```

## Usage

```vue
<script setup lang="ts">
import { Table } from '@/components/ui/Table'
</script>

<template>
  <Table>
    <Table.Caption>Invoices</Table.Caption>
    <Table.Head>
      <Table.Row>
        <Table.Header>Invoice</Table.Header>
        <Table.Header>Amount</Table.Header>
      </Table.Row>
    </Table.Head>
    <Table.Body>
      <Table.Row v-for="invoice in invoices" :key="invoice.id">
        <Table.Data>{{ invoice.number }}</Table.Data>
        <Table.Data>{{ invoice.amount }}</Table.Data>
      </Table.Row>
    </Table.Body>
  </Table>
</template>
```

| Part            | Element     |
| --------------- | ----------- |
| `Table`         | `<table>`   |
| `Table.Caption` | `<caption>` |
| `Table.Head`    | `<thead>`   |
| `Table.Body`    | `<tbody>`   |
| `Table.Foot`    | `<tfoot>`   |
| `Table.Row`     | `<tr>`      |
| `Table.Header`  | `<th>`      |
| `Table.Data`    | `<td>`      |

The table sits inside a container that scrolls horizontally when it does not fit. The container
never widens its parents, also inside flex or grid layouts, because its width does not depend on
the table. Attributes and `class` go to the `<table>`; `containerClass` styles the container.

## Caption, row headers and totals

`Table.Header` inside `Table.Body` or `Table.Foot` names its row. `Table.Foot` emphasizes its
cells and separates them from the body. Align numbers with classes such as `text-right` and
`tabular-nums`.

<DemoBlock src="table/Basic">

<<< @/demos/table/Basic.vue

</DemoBlock>

## Striped and hover rows

There are no props for them: a class on `Table.Body` stripes the rows and one on `Table.Row`
highlights them on hover. Use the same classes in every table to keep them consistent.

<DemoBlock src="table/StripedHover">

<<< @/demos/table/StripedHover.vue

</DemoBlock>

## Size and sticky header

`size` changes the padding of every cell: `sm`, `md` (default) or `lg`. With `stickyHeader`
the header cells stay in view while the table scrolls; give the container a height with
`containerClass`.

<DemoBlock src="table/Sticky">

<<< @/demos/table/Sticky.vue

</DemoBlock>

## Empty and loading states

The table has no built-in states: render a row with one `Table.Data` spanning every column.

<DemoBlock src="table/States">

<<< @/demos/table/States.vue

</DemoBlock>

## Accessibility

- It renders native table elements, so screen readers announce rows, columns and their headers.
- `Table.Header` sets `scope="col"` in `Table.Head` and `scope="row"` elsewhere; pass `scope`
  to change it, for example `colgroup` on a cell that spans a group of columns.
- Name the table with `Table.Caption`, or with `aria-label` when a caption would repeat a
  visible heading. A caption can also be hidden with the `sr-only` class.

## API

### Table props

<ApiTable name="TableProps" />

### Part props

<ApiTable name="TablePartProps" />

### Table.Header props

<ApiTable name="TableHeaderProps" />

### Table.Data props

<ApiTable name="TableDataProps" />

### Slots

<ApiTable name="TableSlots" />
