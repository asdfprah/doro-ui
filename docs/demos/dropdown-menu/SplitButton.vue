<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { ButtonGroup } from '@/components/ui/ButtonGroup'
import { DropdownMenu } from '@/components/ui/DropdownMenu'

const saved = ref('')
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <ButtonGroup aria-label="Save">
      <Button @click="saved = 'Saved'">Save</Button>
      <DropdownMenu placement="bottom-end" aria-label="More save options">
        <template #trigger="{ props }">
          <Button v-bind="props" size="icon" aria-label="More save options">
            <span aria-hidden="true">▾</span>
          </Button>
        </template>
        <DropdownMenu.Item @select="saved = 'Saved as draft'">Save as draft</DropdownMenu.Item>
        <DropdownMenu.Item @select="saved = 'Saved and published'">
          Save and publish
        </DropdownMenu.Item>
      </DropdownMenu>
    </ButtonGroup>
    <span class="text-sm text-muted-foreground" aria-live="polite">{{ saved }}</span>
  </div>
</template>
