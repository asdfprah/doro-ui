<script setup lang="ts">
import { Chip } from '@/components/ui/Chip'

const colors = ['primary', 'secondary', 'accent', 'danger', 'success', 'neutral'] as const
const variants = ['soft', 'solid', 'outline'] as const
</script>

<template>
  <div class="flex flex-col gap-3">
    <div v-for="variant in variants" :key="variant" class="flex flex-wrap gap-2">
      <Chip v-for="color in colors" :key="color" :color="color" :variant="variant">
        {{ color }}
      </Chip>
    </div>
  </div>
</template>
