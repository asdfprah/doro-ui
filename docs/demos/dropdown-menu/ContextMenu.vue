<script setup lang="ts">
import { ref } from 'vue'
import { DropdownMenu } from '@/components/ui/DropdownMenu'

const files = ref(['budget.xlsx', 'notes.md', 'photo.jpg'])
const last = ref('')
</script>

<template>
  <ul class="divide-y divide-border rounded-md border border-border">
    <li v-for="file in files" :key="file">
      <DropdownMenu trigger="contextmenu" :aria-label="`Actions for ${file}`" class="w-44">
        <template #trigger="{ props }">
          <div v-bind="props" tabindex="0" class="px-4 py-2 text-sm focus-visible:bg-muted">
            {{ file }}
          </div>
        </template>
        <DropdownMenu.Item @select="last = `Opened ${file}`">Open</DropdownMenu.Item>
        <DropdownMenu.Item @select="last = `Shared ${file}`">Share</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item color="danger" @select="files = files.filter((name) => name !== file)">
          Delete
        </DropdownMenu.Item>
      </DropdownMenu>
    </li>
  </ul>
  <p class="mt-3 text-sm text-muted-foreground" aria-live="polite">
    {{ last || 'Right-click or long-press a file.' }}
  </p>
</template>
