<script setup lang="ts">
/**
 * Row of a table. It has no style of its own, so classes such as `hover:bg-muted` decide how it
 * looks.
 */
import { useTableContext } from './table-context'
import type { TablePartProps, TableSlots } from './types'

const props = withDefaults(defineProps<TablePartProps>(), { class: undefined })

defineSlots<TableSlots>()

useTableContext('Table.Row')
</script>

<template>
  <tr :class="props.class">
    <slot />
  </tr>
</template>
