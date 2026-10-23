<script setup lang="ts">
import { Button } from '@/components/ui/Button'
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button size="sm">Small</Button>
    <Button size="md">Medium</Button>
    <Button size="lg">Large</Button>
    <Button size="icon" aria-label="Add">+</Button>
  </div>
</template>
