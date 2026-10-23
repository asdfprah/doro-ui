<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@/components/ui/Pagination'

const page = ref(10)
const small = ref(1)
</script>

<template>
  <div class="flex flex-col gap-4">
    <Pagination v-model:page="page" :page-count="20" :siblings="2" color="accent" />
    <Pagination v-model:page="small" :page-count="8" size="sm" :show-edges="false" />
    <div class="max-w-xs rounded-md border border-border p-2">
      <Pagination v-model:page="page" :page-count="20" />
    </div>
  </div>
</template>
