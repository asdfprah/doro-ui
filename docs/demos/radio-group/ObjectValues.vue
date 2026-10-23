<script setup lang="ts">
import { ref } from 'vue'
import { RadioGroup } from '@/components/ui/RadioGroup'

interface Shipping {
  id: string
  label: string
  price: number
}

const options: Shipping[] = [
  { id: 'standard', label: 'Standard', price: 0 },
  { id: 'express', label: 'Express', price: 9 },
]
const shipping = ref<Shipping>(options[0]!)
</script>

<template>
  <div class="flex flex-col gap-4">
    <RadioGroup v-model="shipping" aria-label="Shipping">
      <RadioGroup.Item v-for="option in options" :key="option.id" :value="option">
        {{ option.label }} — {{ option.price ? `$${option.price}` : 'free' }}
      </RadioGroup.Item>
    </RadioGroup>
    <p class="text-sm text-muted-foreground">Total shipping: ${{ shipping.price }}</p>
  </div>
</template>
