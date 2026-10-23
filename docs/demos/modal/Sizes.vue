<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Modal, type ModalSize } from '@/components/ui/Modal'
import { Text, Title } from '@/components/ui/Typography'

const sizes: ModalSize[] = ['sm', 'md', 'lg', 'xl', 'full']
const size = ref<ModalSize>('md')
const open = ref(false)

/**
 * Opens the modal with the given size.
 * @param {ModalSize} value Size to show.
 * @returns {void}
 */
function show(value: ModalSize): void {
  size.value = value
  open.value = true
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button v-for="item in sizes" :key="item" variant="outline" @click="show(item)">
      {{ item }}
    </Button>
  </div>
  <Modal v-model:open="open" :size="size">
    <Modal.Header>
      <Title :level="2" size="lg">Size {{ size }}</Title>
    </Modal.Header>
    <Modal.Body>
      <Text>On small screens the modal always leaves a small margin around it.</Text>
    </Modal.Body>
  </Modal>
</template>
