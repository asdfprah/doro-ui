<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from '@/components/ui/Checkbox'

const newsletter = ref(true)
</script>

<template>
  <div class="flex flex-col gap-2">
    <Checkbox v-model="newsletter">Send me the newsletter</Checkbox>
    <p class="text-sm text-muted-foreground">Subscribed: {{ newsletter }}</p>
  </div>
</template>
