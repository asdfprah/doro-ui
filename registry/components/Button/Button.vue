<script setup lang="ts">
/**
 * Native button with theme colors, visual variants and sizes. While `loading` it shows a spinner
 * next to its content, looks subtly dimmed, keeps the focus and ignores clicks, so a form cannot
 * be submitted twice. Inside a button group it takes the group's color, variant and size unless
 * it sets its own.
 */
import { computed, inject } from 'vue'
import Spinner from '@doro/components/Spinner/Spinner.vue'
import { cn } from '@doro/lib/cn'
import { buttonDefaultsKey } from './button-context'
import { buttonVariants } from './button.variants'
import type { ButtonEmits, ButtonProps, ButtonSlots } from './types'

const props = withDefaults(defineProps<ButtonProps>(), {
  color: undefined,
  variant: undefined,
  size: undefined,
  type: 'button',
  loadingLabel: 'Loading',
  class: undefined,
})

const emit = defineEmits<ButtonEmits>()

defineSlots<ButtonSlots>()

const defaults = inject(buttonDefaultsKey, null)

const resolved = computed(() => ({
  color: props.color ?? defaults?.value.color ?? 'primary',
  variant: props.variant ?? defaults?.value.variant ?? 'solid',
  size: props.size ?? defaults?.value.size ?? 'md',
}))

const inactive = computed(() => props.disabled || props.loading)

const spinnerSize = computed(() => (resolved.value.size === 'lg' ? 'md' : 'sm'))

/**
 * Forwards the click unless the button is disabled or loading; while loading it also cancels
 * the default action, such as submitting a form.
 * @param {MouseEvent} event Click event.
 * @returns {void}
 */
function onClick(event: MouseEvent): void {
  if (inactive.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-disabled="inactive || undefined"
    :aria-busy="loading || undefined"
    :data-variant="resolved.variant"
    :class="cn(buttonVariants(resolved), props.class)"
    @click="onClick"
  >
    <Spinner v-if="loading" :size="spinnerSize" :label="loadingLabel" />
    <slot v-else name="leading" />
    <slot />
    <slot name="trailing" />
  </button>
</template>
