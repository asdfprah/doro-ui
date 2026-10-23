<script setup lang="ts">
/**
 * Label or badge that shows a short piece of information, such as a status, a category or a
 * count. It has no behavior of its own; icons or an action, like a remove button added by a
 * parent component, go in its content next to the text.
 */
import { cn } from '@doro/lib/cn'
import { chipVariants } from './chip.variants'
import type { ChipProps, ChipSlots } from './types'

const props = withDefaults(defineProps<ChipProps>(), {
  color: 'neutral',
  variant: 'soft',
  size: 'md',
  class: undefined,
})

defineSlots<ChipSlots>()
</script>

<template>
  <span :data-variant="variant" :class="cn(chipVariants({ color, variant, size }), props.class)">
    <slot />
  </span>
</template>
