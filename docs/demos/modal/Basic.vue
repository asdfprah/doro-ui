<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Text, Title } from '@/components/ui/Typography'

const open = ref(false)
const name = ref('Ana Pérez')
</script>

<template>
  <Button @click="open = true">Edit profile</Button>
  <Modal v-model:open="open" aria-describedby="profile-hint">
    <Modal.Header>
      <Title :level="2" size="lg">Edit profile</Title>
    </Modal.Header>
    <Modal.Body class="flex flex-col gap-4">
      <Text id="profile-hint" tone="muted" size="sm">Changes are visible to your team.</Text>
      <FormField label="Name">
        <Input v-model="name" />
      </FormField>
    </Modal.Body>
    <Modal.Footer>
      <Button variant="ghost" @click="open = false">Cancel</Button>
      <Button @click="open = false">Save</Button>
    </Modal.Footer>
  </Modal>
</template>
