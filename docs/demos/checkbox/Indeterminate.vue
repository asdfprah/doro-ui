<script setup lang="ts">
import { computed, ref } from 'vue'
import { Checkbox } from '@/components/ui/Checkbox'

const files = ['report.pdf', 'budget.xlsx', 'notes.txt']
const selected = ref<string[]>(['report.pdf'])

const all = computed({
  get: () => selected.value.length === files.length,
  set: (checked: boolean) => {
    selected.value = checked ? [...files] : []
  },
})
const some = computed(() => selected.value.length > 0 && !all.value)
</script>

<template>
  <div class="flex flex-col gap-2">
    <Checkbox v-model="all" :indeterminate="some">Select all</Checkbox>
    <div class="flex flex-col gap-2 ps-6">
      <Checkbox v-for="file in files" :key="file" v-model="selected" :value="file">
        {{ file }}
      </Checkbox>
    </div>
  </div>
</template>
