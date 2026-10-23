<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { MultiSelect } from '@/components/ui/Select'

const skills = ref<string[]>(['Vue', 'TypeScript'])
const options = ['Vue', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Accessibility', 'Testing']
</script>

<template>
  <FormField label="Skills" description="Backspace removes the last one." class="max-w-md">
    <MultiSelect
      v-model="skills"
      :options="options"
      searchable
      clearable
      name="skills"
      placeholder="Add skills"
    />
  </FormField>
</template>
