<script setup lang="ts">
import { ref } from 'vue'
import { Chip } from '@/components/ui/Chip'

const tags = ref(['Vue', 'Tailwind', 'TypeScript'])

/**
 * Removes a tag from the list.
 * @param {string} tag Tag to remove.
 * @returns {void}
 */
function remove(tag: string): void {
  tags.value = tags.value.filter((item) => item !== tag)
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <Chip size="sm" color="success"><span aria-hidden="true">●</span> Active</Chip>
      <Chip color="primary" variant="solid">12</Chip>
      <Chip size="lg">Large</Chip>
    </div>
    <div class="flex flex-wrap gap-2">
      <Chip v-for="tag in tags" :key="tag" color="accent">
        {{ tag }}
        <button
          type="button"
          class="rounded-full hover:bg-accent/15"
          :aria-label="`Remove ${tag}`"
          @click="remove(tag)"
        >
          ×
        </button>
      </Chip>
    </div>
  </div>
</template>
