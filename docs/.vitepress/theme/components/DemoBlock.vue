<script setup lang="ts">
/**
 * Live example of a component, rendered from a file of `docs/demos`, with its source in a
 * collapsible section below. The source is the default slot, usually a `<<<` code import.
 */
import { computed, defineAsyncComponent, type Component } from 'vue'

const props = defineProps<{
  src: string
}>()

const demos = import.meta.glob<Component>('../../../demos/**/*.vue', { import: 'default' })

const demo = computed(() => {
  const load = demos[`../../../demos/${props.src}.vue`]
  if (!load) throw new Error(`Demo "${props.src}" not found.`)
  return defineAsyncComponent(load)
})
</script>

<template>
  <div class="demo">
    <div class="demo-preview vp-raw">
      <component :is="demo" />
    </div>
    <details v-if="$slots.default" class="demo-code">
      <summary>Show code</summary>
      <slot />
    </details>
  </div>
</template>
