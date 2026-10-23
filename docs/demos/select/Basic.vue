<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Select } from '@/components/ui/Select'

const fruit = ref<string | null>(null)
</script>

<template>
  <div class="flex max-w-xs flex-col gap-3">
    <FormField label="Favorite fruit">
      <Select
        v-model="fruit"
        :options="['Apple', 'Banana', 'Cherry', 'Mango', 'Pear']"
        placeholder="Choose a fruit"
        clearable
      />
    </FormField>
    <p class="text-sm text-muted-foreground">Selected: {{ fruit ?? 'none' }}</p>
  </div>
</template>
