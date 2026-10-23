<script setup lang="ts">
/**
 * Body text as a paragraph, an inline span or a block, with theme sizes and colors.
 */
import { cn } from '@doro/lib/cn'
import { textVariants } from './typography.variants'
import type { TextProps, TypographySlots } from './types'

const props = withDefaults(defineProps<TextProps>(), {
  as: 'p',
  size: 'md',
  tone: 'default',
  class: undefined,
})

defineSlots<TypographySlots>()
</script>

<template>
  <component :is="as" :class="cn(textVariants({ size, tone }), props.class)"><slot /></component>
</template>
