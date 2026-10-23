<script setup lang="ts">
import { Checkbox } from '@/components/ui/Checkbox'

const colors = ['primary', 'secondary', 'accent', 'danger', 'success', 'neutral'] as const
const sizes = ['sm', 'md', 'lg'] as const
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap gap-4">
      <Checkbox v-for="color in colors" :key="color" :model-value="true" :color="color">
        {{ color }}
      </Checkbox>
    </div>
    <div class="flex flex-wrap items-center gap-4">
      <Checkbox v-for="size in sizes" :key="size" :model-value="true" :size="size">
        {{ size }}
      </Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
    </div>
  </div>
</template>
