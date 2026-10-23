<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { ConfirmHost, alert, confirm, isDialogCancelled } from '@/components/ui/Confirm'

const result = ref('')

/**
 * Shows a message with a single button.
 * @returns {Promise<void>} Resolves once the alert is closed.
 */
async function notify(): Promise<void> {
  await alert({ title: 'Changes saved', message: 'Your profile is up to date.' })
  result.value = 'Alert closed'
}

/**
 * Asks before a destructive action and reports the answer.
 * @returns {Promise<void>} Resolves once the user answered.
 */
async function deleteProject(): Promise<void> {
  try {
    await confirm({
      title: 'Delete project?',
      message: 'The project and its files will be removed. This cannot be undone.',
      color: 'danger',
      confirmLabel: 'Delete',
    })
    result.value = 'Deleted'
  } catch (error) {
    if (!isDialogCancelled(error)) throw error
    result.value = `Cancelled with ${error.reason}`
  }
}
</script>

<template>
  <ConfirmHost />
  <div class="flex flex-wrap items-center gap-2">
    <Button variant="outline" @click="notify">Show alert</Button>
    <Button color="danger" @click="deleteProject">Delete project</Button>
    <span class="text-sm text-muted-foreground" aria-live="polite">{{ result }}</span>
  </div>
</template>
