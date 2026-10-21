<script setup lang="ts">
/**
 * Heading from `h1` to `h6`. The level sets the document structure and, unless `size` is given,
 * also the visual size, so both can be chosen independently.
 */
import { computed } from 'vue'
import { cn } from '@doro/lib/cn'
import { titleVariants } from './typography.variants'
import type { TitleProps, TitleSize, TypographySlots } from './types'

const props = withDefaults(defineProps<TitleProps>(), {
  level: 2,
  size: undefined,
  class: undefined,
})

defineSlots<TypographySlots>()

const SIZE_BY_LEVEL: Record<number, TitleSize> = {
  1: '3xl',
  2: '2xl',
  3: 'xl',
  4: 'lg',
  5: 'md',
  6: 'sm',
}

const tag = computed(() => `h${props.level}`)
const size = computed(() => props.size ?? SIZE_BY_LEVEL[props.level] ?? '2xl')
</script>

<template>
  <component :is="tag" :class="cn(titleVariants({ size }), props.class)"><slot /></component>
</template>
