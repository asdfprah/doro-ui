<script setup lang="ts">
import { ref } from 'vue'
import { RadioGroup } from '@/components/ui/RadioGroup'

const size = ref<number | null>(null)
</script>

<template>
  <div class="flex flex-col gap-4">
    <RadioGroup
      v-model="size"
      aria-label="Shirt size"
      orientation="horizontal"
      color="accent"
      size="lg"
    >
      <RadioGroup.Item :value="38">S</RadioGroup.Item>
      <RadioGroup.Item :value="40">M</RadioGroup.Item>
      <RadioGroup.Item :value="42" color="danger">L (last units)</RadioGroup.Item>
    </RadioGroup>
    <p class="text-sm text-muted-foreground">Selected: {{ size ?? 'none' }}</p>
  </div>
</template>
