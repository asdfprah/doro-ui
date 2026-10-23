<script setup lang="ts">
import { Popover } from '@/components/ui/Popover'
</script>

<template>
  <Popover trigger="contextmenu" aria-label="File details">
    <template #trigger="{ props }">
      <div
        v-bind="props"
        tabindex="0"
        class="grid h-32 place-items-center rounded-md border border-dashed border-border text-sm text-muted-foreground"
      >
        Right-click, long-press or press the context menu key here
      </div>
    </template>
    <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt class="text-muted-foreground">Name</dt>
      <dd>report.pdf</dd>
      <dt class="text-muted-foreground">Size</dt>
      <dd>2.4 MB</dd>
    </dl>
  </Popover>
</template>
