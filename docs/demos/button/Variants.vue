<script setup lang="ts">
import { Button } from '@/components/ui/Button'

const colors = ['primary', 'secondary', 'accent', 'danger', 'success', 'neutral'] as const
const variants = ['solid', 'outline', 'soft', 'ghost'] as const
</script>

<template>
  <div class="flex flex-col gap-3">
    <div v-for="variant in variants" :key="variant" class="flex flex-wrap gap-2">
      <Button v-for="color in colors" :key="color" :color="color" :variant="variant">
        {{ color }}
      </Button>
    </div>
  </div>
</template>
