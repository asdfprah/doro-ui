<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Select } from '@/components/ui/Select'

interface Country {
  code: string
  name: string
  available: boolean
}

const countries: Country[] = [
  { code: 'AR', name: 'Argentina', available: true },
  { code: 'CL', name: 'Chile', available: true },
  { code: 'CO', name: 'Colombia', available: false },
  { code: 'PE', name: 'Peru', available: true },
]

const code = ref<string | null>('CL')
const country = ref<Country | null>(null)
</script>

<template>
  <div class="grid gap-4 @md:grid-cols-2">
    <FormField label="Country code" :description="`Model: ${code ?? 'null'}`">
      <Select
        v-model="code"
        :options="countries"
        option-label="name"
        option-value="code"
        :option-disabled="(option) => !option.available"
      />
    </FormField>
    <FormField label="Whole country" :description="`Model: ${country?.name ?? 'null'}`">
      <Select
        v-model="country"
        :options="countries"
        option-label="name"
        option-value="code"
        return-object
        placeholder="Choose a country"
      />
    </FormField>
  </div>
</template>
