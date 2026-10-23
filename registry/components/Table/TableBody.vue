<script setup lang="ts">
/**
 * Body section of a table, with its data rows separated by borders.
 */
import { provide } from 'vue'
import { useTableContext, tableSectionKey } from './table-context'
import type { TablePartProps, TableSlots } from './types'

const props = withDefaults(defineProps<TablePartProps>(), { class: undefined })

defineSlots<TableSlots>()

useTableContext('Table.Body')
provide(tableSectionKey, 'body')
</script>

<template>
  <tbody :class="props.class">
    <slot />
  </tbody>
</template>
