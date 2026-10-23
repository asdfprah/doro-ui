<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Input } from '@/components/ui/Input'
import { useDebouncedRef } from '@/composables/useTiming'

const fruits = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Lemon', 'Mango']

const query = ref('')
const debouncedQuery = useDebouncedRef(query, 400)
const searches = ref(0)

const results = computed(() => {
  const text = debouncedQuery.value.trim().toLowerCase()
  return fruits.filter((fruit) => fruit.toLowerCase().includes(text))
})

watch(debouncedQuery, () => (searches.value += 1))
</script>

<template>
  <div class="flex max-w-sm flex-col gap-3">
    <Input v-model="query" type="search" placeholder="Search fruits" aria-label="Search fruits" />
    <p class="text-sm text-muted-foreground">
      Searching for “{{ debouncedQuery }}” · {{ searches }} searches run
    </p>
    <ul class="text-sm">
      <li v-for="fruit in results" :key="fruit">{{ fruit }}</li>
    </ul>
  </div>
</template>
