<script setup lang="ts">
/**
 * Native table inside a container that scrolls horizontally on narrow screens. It shares its
 * size and sticky header with its parts: Table.Caption, Table.Head, Table.Body, Table.Foot,
 * Table.Row, Table.Header and Table.Data.
 */
import { computed, provide } from 'vue'
import { cn } from '@doro/lib/cn'
import { tableKey } from './table-context'
import { tableVariants } from './table.variants'
import type { TableProps, TableSlots } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TableProps>(), {
  size: 'md',
  containerClass: undefined,
  class: undefined,
})

defineSlots<TableSlots>()

provide(
  tableKey,
  computed(() => ({ size: props.size, stickyHeader: props.stickyHeader })),
)

const styles = tableVariants()
</script>

<template>
  <div :class="cn(styles.container(), props.containerClass)">
    <table v-bind="$attrs" :class="cn(styles.table(), props.class)">
      <slot />
    </table>
  </div>
</template>
