<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { DropdownMenu, type DropdownMenuSelectEvent } from '@/components/ui/DropdownMenu'

const last = ref('')
const pinned = ref(false)

/**
 * Pins or unpins the document and keeps the menu open to show the change.
 * @param {DropdownMenuSelectEvent} event Selection event of the item.
 * @returns {void}
 */
function togglePin(event: DropdownMenuSelectEvent): void {
  event.preventDefault()
  pinned.value = !pinned.value
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <DropdownMenu aria-label="Document actions" class="w-52">
      <template #trigger="{ props }">
        <Button v-bind="props" variant="outline">Actions</Button>
      </template>
      <DropdownMenu.Label>report.pdf</DropdownMenu.Label>
      <DropdownMenu.Group label="Edit">
        <DropdownMenu.Item @select="last = 'Rename'">Rename</DropdownMenu.Item>
        <DropdownMenu.Item @select="last = 'Duplicate'">Duplicate</DropdownMenu.Item>
        <DropdownMenu.Item disabled>Move (no folders)</DropdownMenu.Item>
      </DropdownMenu.Group>
      <DropdownMenu.Item @select="togglePin">{{ pinned ? 'Unpin' : 'Pin' }}</DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Item color="danger" @select="last = 'Delete'">Delete</DropdownMenu.Item>
    </DropdownMenu>
    <span class="text-sm text-muted-foreground" aria-live="polite">
      {{ last && `Chose ${last}` }}{{ pinned ? ' · Pinned' : '' }}
    </span>
  </div>
</template>
