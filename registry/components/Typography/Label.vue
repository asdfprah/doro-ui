<script setup lang="ts">
/**
 * Form label text with an optional required indicator. Use `for` to point it to a control, or
 * wrap the control inside it.
 */
import { computed } from 'vue'
import { cn } from '@doro/lib/cn'
import { labelVariants } from './typography.variants'
import type { LabelProps, TypographySlots } from './types'

const props = withDefaults(defineProps<LabelProps>(), { size: 'sm', class: undefined })

defineSlots<TypographySlots>()

const styles = computed(() => labelVariants({ size: props.size }))
</script>

<template>
  <label :class="cn(styles.root(), props.class)">
    <slot /><span v-if="required" aria-hidden="true" :class="styles.required()">*</span>
  </label>
</template>
