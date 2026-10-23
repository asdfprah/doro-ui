<script setup lang="ts">
/**
 * Title of a table, read by screen readers when they reach it. Hide it visually with the
 * `sr-only` class when the page already shows a heading.
 */
import { cn } from '@doro/lib/cn'
import { useTableContext } from './table-context'
import { tableVariants } from './table.variants'
import type { TablePartProps, TableSlots } from './types'

const props = withDefaults(defineProps<TablePartProps>(), { class: undefined })

defineSlots<TableSlots>()

useTableContext('Table.Caption')
const styles = tableVariants()
</script>

<template>
  <caption :class="cn(styles.caption(), props.class)">
    <slot />
  </caption>
</template>
