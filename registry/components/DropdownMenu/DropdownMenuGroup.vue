<script setup lang="ts">
/**
 * Set of related items in a dropdown menu, optionally with a visible title that also names the
 * group for screen readers.
 */
import { useId } from 'vue'
import { cn } from '@doro/lib/cn'
import { useDropdownMenuContext } from './dropdown-menu-context'
import { dropdownMenuVariants } from './dropdown-menu.variants'
import type { DropdownMenuGroupProps, DropdownMenuPartSlots } from './types'

const props = withDefaults(defineProps<DropdownMenuGroupProps>(), {
  label: undefined,
  class: undefined,
})

defineSlots<DropdownMenuPartSlots>()

useDropdownMenuContext('DropdownMenu.Group')
const labelId = useId()
const styles = dropdownMenuVariants()
</script>

<template>
  <div
    role="group"
    :aria-labelledby="label ? labelId : undefined"
    :class="cn(styles.group(), props.class)"
  >
    <div v-if="label" :id="labelId" role="presentation" :class="styles.label()">{{ label }}</div>
    <slot />
  </div>
</template>
