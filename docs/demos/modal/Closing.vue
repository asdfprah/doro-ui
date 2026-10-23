<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Modal, type ModalCloseReason } from '@/components/ui/Modal'
import { Text, Title } from '@/components/ui/Typography'

const open = ref(false)
const log = ref<string[]>([])

/**
 * Records how the user closed the modal.
 * @param {ModalCloseReason} reason How it was closed.
 * @returns {void}
 */
function onClose(reason: ModalCloseReason): void {
  log.value = [...log.value, `close: ${reason}`]
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <Button class="self-start" @click="open = true">Open</Button>
    <Text size="sm" tone="muted">Events: {{ log.join(', ') || 'none yet' }}</Text>
  </div>
  <Modal
    v-model:open="open"
    size="sm"
    :close-on-backdrop="false"
    @close="onClose"
    @closed="log = [...log, 'closed']"
  >
    <Modal.Header>
      <Title :level="2" size="lg">Unsaved changes</Title>
    </Modal.Header>
    <Modal.Body>
      <Text>Clicking outside does nothing here; use Escape, the close button or an action.</Text>
    </Modal.Body>
    <Modal.Footer>
      <Button color="danger" @click="open = false">Discard</Button>
    </Modal.Footer>
  </Modal>
</template>
