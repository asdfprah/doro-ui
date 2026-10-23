<script setup lang="ts">
import { Label } from '@/components/ui/Typography'
</script>

<template>
  <div class="flex max-w-sm flex-col gap-2">
    <Label for="company" required>Company</Label>
    <input
      id="company"
      class="h-10 rounded-md border border-input bg-background px-3 text-sm"
      autocomplete="organization"
      required
    />
  </div>
</template>
