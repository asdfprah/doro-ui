<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Select } from '@/components/ui/Select'

interface Status {
  value: string
  label: string
  color: string
}

const statuses: Status[] = [
  { value: 'todo', label: 'To do', color: 'bg-slate-400' },
  { value: 'doing', label: 'In progress', color: 'bg-amber-500' },
  { value: 'done', label: 'Done', color: 'bg-green-600' },
]

const status = ref<string | null>('doing')
</script>

<template>
  <FormField label="Status" class="max-w-xs">
    <Select v-model="status" :options="statuses">
      <template #option="{ option, selected }">
        <span class="flex items-center gap-2">
          <span :class="['size-2 rounded-full', option.color]" aria-hidden="true" />
          <span :class="{ 'font-semibold': selected }">{{ option.label }}</span>
        </span>
      </template>
      <template #value="{ option, label }">
        <span class="flex items-center gap-2">
          <span v-if="option" :class="['size-2 rounded-full', option.color]" aria-hidden="true" />
          {{ label || 'No status' }}
        </span>
      </template>
      <template #suffix>
        <Button size="sm" variant="ghost" @click="status = 'todo'">Reset</Button>
      </template>
    </Select>
  </FormField>
</template>
