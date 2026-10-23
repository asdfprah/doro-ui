<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'

const name = ref('')
const quantity = ref<number | null>(1)
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Full name">
      <Input v-model.trim="name" placeholder="Ana Rojas" autocomplete="name" />
    </FormField>
    <FormField label="Quantity" :description="`Model value: ${JSON.stringify(quantity)}`">
      <Input v-model="quantity" type="number" :min="0" inputmode="numeric" />
    </FormField>
    <div class="flex flex-col gap-2">
      <Input size="sm" placeholder="Small" aria-label="Small input" />
      <Input size="lg" placeholder="Large" aria-label="Large input" />
      <Input model-value="Read only" readonly aria-label="Read only input" />
      <Input placeholder="Disabled" disabled aria-label="Disabled input" />
    </div>
  </div>
</template>
