<script setup lang="ts">
/**
 * Header cell. In Table.Head it names a column (`scope="col"`); in Table.Body or Table.Foot it
 * names its row (`scope="row"`). A `scope` attribute replaces the default.
 */
import { computed } from 'vue'
import { cn } from '@doro/lib/cn'
import { useTableContext, useTableSection } from './table-context'
import { tableVariants } from './table.variants'
import type { TableHeaderProps, TableSlots } from './types'

const props = withDefaults(defineProps<TableHeaderProps>(), { class: undefined })

defineSlots<TableSlots>()

const table = useTableContext('Table.Header')
const section = useTableSection()

const classes = computed(() =>
  cn(
    tableVariants({
      size: table.value.size,
      section,
      sticky: table.value.stickyHeader,
    }).header(),
    props.class,
  ),
)
</script>

<template>
  <th :scope="section === 'head' ? 'col' : 'row'" :class="classes"><slot /></th>
</template>
