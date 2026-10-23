<script setup lang="ts">
import { Button } from '@/components/ui/Button'
import { ButtonGroup } from '@/components/ui/ButtonGroup'
</script>

<template>
  <div class="flex flex-wrap items-start gap-4">
    <ButtonGroup aria-label="Text alignment" variant="outline" color="neutral">
      <Button>Left</Button>
      <Button>Center</Button>
      <Button>Right</Button>
    </ButtonGroup>
    <ButtonGroup aria-label="Zoom" variant="soft" size="sm">
      <Button aria-label="Zoom out">−</Button>
      <Button aria-label="Zoom in">+</Button>
    </ButtonGroup>
  </div>
</template>
