<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@/components/ui/Pagination'

const page = ref(1)
</script>

<template>
  <Pagination
    v-model:page="page"
    :page-count="12"
    :get-href="(target) => `?page=${target}`"
    label="Search results pages"
  />
</template>
