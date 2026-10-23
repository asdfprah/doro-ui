<script setup lang="ts">
/**
 * Header section of a table; its cells take the muted header style and, with `stickyHeader`,
 * stay in view while the table scrolls.
 */
import { provide } from 'vue'
import { useTableContext, tableSectionKey } from './table-context'
import type { TablePartProps, TableSlots } from './types'

const props = withDefaults(defineProps<TablePartProps>(), { class: undefined })

defineSlots<TableSlots>()

useTableContext('Table.Head')
provide(tableSectionKey, 'head')
</script>

<template>
  <thead :class="props.class">
    <slot />
  </thead>
</template>
