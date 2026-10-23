<script setup lang="ts">
import { Button } from '@/components/ui/Button'
import { Popover } from '@/components/ui/Popover'

const placements = ['top', 'bottom-end', 'start', 'end'] as const
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Popover
      v-for="placement in placements"
      :key="placement"
      :placement="placement"
      :initial-focus="false"
      :aria-label="`Placed at ${placement}`"
      class="p-2 text-sm"
    >
      <template #trigger="{ props }">
        <Button v-bind="props" variant="soft">{{ placement }}</Button>
      </template>
      Placed at {{ placement }}
    </Popover>
    <Popover match-trigger-width aria-label="Same width" class="text-sm">
      <template #trigger="{ props }">
        <Button v-bind="props" variant="outline" class="w-60">Same width as me</Button>
      </template>
      The panel takes the width of its trigger.
    </Popover>
  </div>
</template>
