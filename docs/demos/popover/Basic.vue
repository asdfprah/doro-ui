<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Popover } from '@/components/ui/Popover'

const name = ref('Ana')
</script>

<template>
  <Popover aria-label="Edit name" class="w-64">
    <template #trigger="{ props }">
      <Button v-bind="props" variant="outline">Edit name</Button>
    </template>
    <template #default="{ close }">
      <form class="flex flex-col gap-3" @submit.prevent="close">
        <Input v-model="name" aria-label="Name" />
        <Button type="submit" size="sm">Save</Button>
      </form>
    </template>
  </Popover>
  <p class="mt-3 text-sm">Hello, {{ name }}.</p>
</template>
