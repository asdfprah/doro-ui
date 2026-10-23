<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@/components/ui/Pagination'

const page = ref(4)
</script>

<template>
  <div class="flex flex-col gap-3">
    <Pagination v-model:page="page" :total="240" :page-size="20" />
    <p class="text-sm text-muted-foreground">Showing page {{ page }}</p>
  </div>
</template>
