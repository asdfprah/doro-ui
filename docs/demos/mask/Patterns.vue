<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { patternMask } from '@/lib/mask'

const date = patternMask('##/##/####', { output: 'formatted' })
const phone = patternMask(['#### ####', '# #### ####'])
const rut = patternMask('##.###.###-V', {
  reverse: true,
  tokens: { V: { pattern: /[\dkK]/, transform: (char) => char.toUpperCase() } },
})

const birthday = ref('')
const phoneNumber = ref('')
const rutNumber = ref('')
</script>

<template>
  <div class="grid gap-4 @md:grid-cols-3">
    <FormField label="Birthday" :description="`v-model: ${JSON.stringify(birthday)}`">
      <Input v-model="birthday" :mask="date" placeholder="dd/mm/yyyy" inputmode="numeric" />
    </FormField>
    <FormField label="Phone" :description="`v-model: ${JSON.stringify(phoneNumber)}`">
      <Input v-model="phoneNumber" :mask="phone" inputmode="tel" />
    </FormField>
    <FormField label="RUT" :description="`v-model: ${JSON.stringify(rutNumber)}`">
      <Input v-model="rutNumber" :mask="rut" placeholder="12.345.678-K" />
    </FormField>
  </div>
</template>
