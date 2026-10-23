<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useThrottleFn } from '@/composables/useTiming'

const area = useTemplateRef<HTMLElement>('area')
const events = ref(0)
const updates = ref(0)
const position = ref({ x: 0, y: 0 })

const track = useThrottleFn((x: number, y: number) => {
  const box = area.value?.getBoundingClientRect()
  if (!box) return
  updates.value += 1
  position.value = { x: Math.round(x - box.left), y: Math.round(y - box.top) }
}, 200)

/**
 * Counts every pointer move and passes its coordinates to the throttled tracker.
 * @param {PointerEvent} event Pointer move event.
 * @returns {void}
 */
function onMove(event: PointerEvent): void {
  events.value += 1
  track(event.clientX, event.clientY)
}
</script>

<template>
  <div
    ref="area"
    class="grid h-40 place-items-center rounded-md border border-dashed border-border text-sm"
    @pointermove="onMove"
  >
    <p class="text-center">
      Move the pointer here<br />
      {{ events }} events · {{ updates }} updates · x {{ position.x }}, y {{ position.y }}
    </p>
  </div>
</template>
