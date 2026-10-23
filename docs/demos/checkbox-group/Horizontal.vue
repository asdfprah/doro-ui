<script setup lang="ts">
import { ref } from 'vue'
import { CheckboxGroup } from '@/components/ui/CheckboxGroup'

const days = ref<number[]>([1, 3])
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
</script>

<template>
  <div class="flex flex-col gap-4">
    <CheckboxGroup
      v-model="days"
      aria-label="Working days"
      orientation="horizontal"
      color="success"
      size="sm"
    >
      <CheckboxGroup.Item v-for="(day, index) in weekdays" :key="day" :value="index + 1">
        {{ day }}
      </CheckboxGroup.Item>
    </CheckboxGroup>
    <CheckboxGroup :model-value="['a']" aria-label="Disabled group" disabled>
      <CheckboxGroup.Item value="a">Disabled and checked</CheckboxGroup.Item>
      <CheckboxGroup.Item value="b">Disabled</CheckboxGroup.Item>
    </CheckboxGroup>
  </div>
</template>
