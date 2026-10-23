<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'

const saving = ref(false)

/**
 * Simulates a request that takes two seconds.
 * @returns {Promise<void>} Resolves when the request ends.
 */
async function save(): Promise<void> {
  saving.value = true
  await new Promise((resolve) => setTimeout(resolve, 2000))
  saving.value = false
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button :loading="saving" loading-label="Saving" @click="save">Save changes</Button>
    <Button variant="outline" disabled>Disabled</Button>
  </div>
</template>
