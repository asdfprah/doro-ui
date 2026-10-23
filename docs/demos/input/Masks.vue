<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { numberMask, patternMask } from '@/lib/mask'

const phoneMask = patternMask(['(###) ###-####', '+# (###) ###-####'])
const priceMask = numberMask({ prefix: '$ ', thousands: ',', decimal: '.', decimals: 2 })
const dateMask = patternMask('##/##/####', { output: 'formatted' })

const phone = ref('')
const price = ref('')
const date = ref('')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Phone" :description="`Model value: ${JSON.stringify(phone)}`">
      <Input v-model="phone" :mask="phoneMask" type="tel" autocomplete="tel" />
    </FormField>
    <FormField label="Price" :description="`Model value: ${JSON.stringify(price)}`">
      <Input v-model="price" :mask="priceMask" inputmode="decimal" />
    </FormField>
    <FormField label="Date" :description="`Model value: ${JSON.stringify(date)}`">
      <Input v-model="date" :mask="dateMask" placeholder="DD/MM/YYYY" inputmode="numeric" />
    </FormField>
  </div>
</template>
