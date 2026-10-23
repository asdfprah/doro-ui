<script setup lang="ts">
import { Button } from '@/components/ui/Button'
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap gap-2">
      <Button variant="soft">
        <template #leading><span aria-hidden="true">←</span></template>
        Back
      </Button>
      <Button>
        Next
        <template #trailing><span aria-hidden="true">→</span></template>
      </Button>
    </div>
    <Button class="w-full" color="success">Full width</Button>
  </div>
</template>
