<script setup lang="ts">
/**
 * Data cell. Its padding follows the table size, and its border and emphasis follow the section
 * it is in.
 */
import { computed } from 'vue'
import { cn } from '@doro/lib/cn'
import { useTableContext, useTableSection } from './table-context'
import { tableVariants } from './table.variants'
import type { TableDataProps, TableSlots } from './types'

const props = withDefaults(defineProps<TableDataProps>(), { class: undefined })

defineSlots<TableSlots>()

const table = useTableContext('Table.Data')
const section = useTableSection()

const classes = computed(() =>
  cn(
    tableVariants({
      size: table.value.size,
      section,
      sticky: table.value.stickyHeader,
    }).data(),
    props.class,
  ),
)
</script>

<template>
  <td :class="classes"><slot /></td>
</template>
