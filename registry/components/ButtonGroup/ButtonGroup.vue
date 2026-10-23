<script setup lang="ts">
/**
 * Joins buttons visually while each one keeps working on its own, e.g. a main action next to a
 * dropdown trigger. The color, variant and size given to the group apply to every button that
 * does not set its own. Give it an `aria-label` describing what the buttons do together.
 */
import { computed, provide } from 'vue'
import { buttonDefaultsKey } from '@doro/components/Button/button-context'
import { cn } from '@doro/lib/cn'
import { buttonGroupVariants } from './button-group.variants'
import type { ButtonGroupProps, ButtonGroupSlots } from './types'

const props = withDefaults(defineProps<ButtonGroupProps>(), {
  color: undefined,
  variant: undefined,
  size: undefined,
  orientation: 'horizontal',
  class: undefined,
})

defineSlots<ButtonGroupSlots>()

provide(
  buttonDefaultsKey,
  computed(() => ({ color: props.color, variant: props.variant, size: props.size })),
)
</script>

<template>
  <div
    role="group"
    :data-orientation="orientation"
    :class="cn(buttonGroupVariants({ orientation }), props.class)"
  >
    <slot />
  </div>
</template>
