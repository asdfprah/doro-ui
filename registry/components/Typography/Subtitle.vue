<script setup lang="ts">
/**
 * Secondary line of text that accompanies a title, in a muted color.
 */
import { cn } from '@doro/lib/cn'
import { textVariants } from './typography.variants'
import type { SubtitleProps, TypographySlots } from './types'

const props = withDefaults(defineProps<SubtitleProps>(), { size: 'md', class: undefined })

defineSlots<TypographySlots>()
</script>

<template>
  <p :class="cn(textVariants({ size, tone: 'muted' }), props.class)"><slot /></p>
</template>
