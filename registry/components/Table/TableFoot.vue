<script setup lang="ts">
/**
 * Footer section of a table for totals or summaries; its cells are emphasized and separated from
 * the body by a border.
 */
import { provide } from 'vue'
import { useTableContext, tableSectionKey } from './table-context'
import type { TablePartProps, TableSlots } from './types'

const props = withDefaults(defineProps<TablePartProps>(), { class: undefined })

defineSlots<TableSlots>()

useTableContext('Table.Foot')
provide(tableSectionKey, 'foot')
</script>

<template>
  <tfoot :class="props.class">
    <slot />
  </tfoot>
</template>
