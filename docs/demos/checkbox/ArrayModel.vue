<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from '@/components/ui/Checkbox'

const toppings = ref<string[]>(['cheese'])
</script>

<template>
  <div class="flex flex-col gap-2">
    <Checkbox v-model="toppings" value="cheese">Cheese</Checkbox>
    <Checkbox v-model="toppings" value="mushrooms">Mushrooms</Checkbox>
    <Checkbox v-model="toppings" value="olives">Olives</Checkbox>
    <p class="text-sm text-muted-foreground">Toppings: {{ toppings.join(', ') || 'none' }}</p>
  </div>
</template>
