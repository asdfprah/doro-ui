<script setup lang="ts">
/**
 * Non-interactive block of a dropdown menu with any content, such as a section title or the
 * signed-in user. Keyboard navigation skips it.
 */
import { cn } from '@doro/lib/cn'
import { useDropdownMenuContext } from './dropdown-menu-context'
import { dropdownMenuVariants } from './dropdown-menu.variants'
import type { DropdownMenuPartProps, DropdownMenuPartSlots } from './types'

const props = withDefaults(defineProps<DropdownMenuPartProps>(), { class: undefined })

defineSlots<DropdownMenuPartSlots>()

useDropdownMenuContext('DropdownMenu.Label')
</script>

<template>
  <div role="presentation" :class="cn(dropdownMenuVariants().label(), props.class)">
    <slot />
  </div>
</template>
