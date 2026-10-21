<script setup lang="ts">
/**
 * Line that separates groups of items in a dropdown menu.
 */
import { cn } from '@doro/lib/cn'
import { useDropdownMenuContext } from './dropdown-menu-context'
import { dropdownMenuVariants } from './dropdown-menu.variants'
import type { DropdownMenuPartProps } from './types'

const props = withDefaults(defineProps<DropdownMenuPartProps>(), { class: undefined })

useDropdownMenuContext('DropdownMenu.Separator')
</script>

<template>
  <div
    role="separator"
    aria-orientation="horizontal"
    :class="cn(dropdownMenuVariants().separator(), props.class)"
  />
</template>
