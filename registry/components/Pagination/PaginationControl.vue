<script setup lang="ts">
/**
 * One control of a pagination: a page, the previous or next button or a first or last page
 * button. It renders a link when it has a URL, where plain clicks update the page while modified
 * clicks open the URL as usual, and a button otherwise.
 */
import { computed } from 'vue'
import { buttonVariants } from '@doro/components/Button/button.variants'
import type { ButtonColor } from '@doro/components/Button/types'
import { cn } from '@doro/lib/cn'
import { paginationVariants } from './pagination.variants'
import type { PaginationSize } from './types'

const props = defineProps<{
  page: number
  label: string
  color: ButtonColor
  size: PaginationSize
  current?: boolean
  disabled?: boolean
  href?: string
}>()

const emit = defineEmits<{
  select: [page: number]
}>()

defineSlots<{
  default?: () => unknown
}>()

const classes = computed(() =>
  cn(
    buttonVariants({
      color: props.current ? props.color : 'neutral',
      variant: props.current ? 'solid' : 'ghost',
      size: props.size,
    }),
    paginationVariants({ size: props.size }).item(),
  ),
)

/**
 * Updates the page on plain clicks, letting the browser open the link on modified clicks.
 * @param {MouseEvent} event Click event.
 * @returns {void}
 */
function onClick(event: MouseEvent): void {
  if (props.href) {
    const modified =
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (modified) return
    event.preventDefault()
  }
  emit('select', props.page)
}
</script>

<template>
  <a
    v-if="href && !disabled"
    :href="href"
    :aria-label="label"
    :aria-current="current ? 'page' : undefined"
    :class="classes"
    @click="onClick"
  >
    <slot />
  </a>
  <button
    v-else
    type="button"
    :aria-label="label"
    :aria-current="current ? 'page' : undefined"
    :disabled="disabled"
    :class="classes"
    @click="onClick"
  >
    <slot />
  </button>
</template>
