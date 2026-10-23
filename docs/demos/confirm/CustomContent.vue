<script setup lang="ts">
import { h, ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { confirm, isDialogCancelled } from '@/components/ui/Confirm'

const deleteFiles = ref(false)
const result = ref('')

/**
 * Asks to leave the team with a checkbox inside the dialog, then reads its value.
 * @returns {Promise<void>} Resolves once the user answered.
 */
async function leaveTeam(): Promise<void> {
  deleteFiles.value = false
  try {
    await confirm({
      title: 'Leave team?',
      message: 'You will lose access to its projects.',
      confirmLabel: 'Leave',
      content: () =>
        h(
          Checkbox,
          {
            modelValue: deleteFiles.value,
            'onUpdate:modelValue': (value: unknown) => (deleteFiles.value = value === true),
          },
          () => 'Also delete my uploaded files',
        ),
    })
    result.value = deleteFiles.value ? 'Left and deleted files' : 'Left, files kept'
  } catch (error) {
    if (!isDialogCancelled(error)) throw error
    result.value = 'Stayed'
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button variant="outline" @click="leaveTeam">Leave team</Button>
    <span class="text-sm text-muted-foreground" aria-live="polite">{{ result }}</span>
  </div>
</template>
