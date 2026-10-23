<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { isDialogCancelled, prompt } from '@/components/ui/Confirm'

const fileName = ref('report.pdf')

/**
 * Asks for a new file name, keeping the dialog open while it is empty.
 * @returns {Promise<void>} Resolves once the user answered.
 */
async function rename(): Promise<void> {
  try {
    fileName.value = await prompt({
      title: 'Rename file',
      label: 'File name',
      defaultValue: fileName.value,
      confirmLabel: 'Rename',
      validate: (value) => (value.trim() ? null : 'Enter a name'),
    })
  } catch (error) {
    if (!isDialogCancelled(error)) throw error
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button variant="outline" @click="rename">Rename</Button>
    <span class="text-sm">{{ fileName }}</span>
  </div>
</template>
