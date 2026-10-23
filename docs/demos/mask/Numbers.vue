<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { numberMask } from '@/lib/mask'

const clp = numberMask({ prefix: '$' })
const weight = numberMask({ decimals: 2, negative: true, suffix: ' kg' })

const price = ref('')
const delta = ref('')
</script>

<template>
  <div class="grid gap-4 @md:grid-cols-2">
    <FormField label="Price" :description="`v-model: ${JSON.stringify(price)}`">
      <Input v-model="price" :mask="clp" inputmode="numeric" />
    </FormField>
    <FormField label="Weight change" :description="`v-model: ${JSON.stringify(delta)}`">
      <Input v-model="delta" :mask="weight" inputmode="decimal" />
    </FormField>
  </div>
</template>
