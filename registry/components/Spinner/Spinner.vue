<script setup lang="ts">
/**
 * Spinning indicator for work in progress. It inherits the current text color and announces
 * its label to screen readers through a status region.
 */
import { computed } from 'vue'
import { cn } from '@doro/lib/cn'
import { spinnerVariants } from './spinner.variants'
import type { SpinnerProps } from './types'

const props = withDefaults(defineProps<SpinnerProps>(), {
  size: 'md',
  label: 'Loading',
  class: undefined,
})

const styles = computed(() => spinnerVariants({ size: props.size }))
</script>

<template>
  <span role="status" :class="cn(styles.root(), props.class)">
    <svg :class="styles.icon()" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        :class="styles.track()"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="3"
      />
      <path
        :class="styles.indicator()"
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
