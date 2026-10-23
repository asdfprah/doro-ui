# Pagination

Page navigation with a range of pages that keeps its length while moving, first and last page
buttons, a compact view for narrow containers and optional links.

```sh
npx doro-ui add pagination
```

## Usage

`v-model:page` holds the current page, starting at 1. Give the number of items with `total` and
`pageSize`, or the number of pages with `pageCount`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@/components/ui/Pagination'

const page = ref(1)
</script>

<template>
  <Pagination v-model:page="page" :total="240" :page-size="20" />
</template>
```

## Basic

The first and last pages are always visible, and the range keeps the same number of buttons as
the current page moves, so the controls do not jump under the pointer.

<DemoBlock src="pagination/Basic">

<<< @/demos/pagination/Basic.vue

</DemoBlock>

## Options

`siblings` and `boundaries` set how many pages are shown around the current one and at each
end. `showEdges` and `showArrows` hide the first/last and previous/next buttons. In a container
narrower than `28rem` the pages are replaced by a "Page N of M" text.

<DemoBlock src="pagination/Options">

<<< @/demos/pagination/Options.vue

</DemoBlock>

## Links

With `getHref`, every page is a link to that URL, so search engines can follow them and users can
open a page in a new tab. Plain clicks still only update `v-model:page`.

<DemoBlock src="pagination/Links">

<<< @/demos/pagination/Links.vue

</DemoBlock>

## Accessibility

- The navigation is a `<nav>` named by `label`, `Pagination` by default.
- The current page has `aria-current="page"`, and every control has an accessible name from
  `pageLabel`, `previousLabel`, `nextLabel`, `firstLabel` and `lastLabel`, all translatable.
- Controls that cannot be used, such as "previous" on the first page, are disabled.
- The ellipses are hidden from screen readers.

## API

### Props

<ApiTable name="PaginationProps" />

### Slots

<ApiTable name="PaginationSlots" />
