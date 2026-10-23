<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { SideSheet, type SideSheetSide, type SideSheetWidth } from '@/components/ui/SideSheet'
import { Text, Title } from '@/components/ui/Typography'

const open = ref(false)
const side = ref<SideSheetSide>('start')
const width = ref<SideSheetWidth>('md')

/**
 * Opens the sheet from a side with a width.
 * @param {SideSheetSide} from Edge to slide from.
 * @param {SideSheetWidth} size Preset or CSS length.
 * @returns {void}
 */
function show(from: SideSheetSide, size: SideSheetWidth): void {
  side.value = from
  width.value = size
  open.value = true
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button variant="outline" @click="show('start', 'sm')">Start, sm</Button>
    <Button variant="outline" @click="show('end', 'lg')">End, lg</Button>
    <Button variant="outline" @click="show('end', '420px')">End, 420px</Button>
    <Button variant="outline" @click="show('start', 'full')">Start, full</Button>
  </div>
  <SideSheet v-model:open="open" :side="side" :width="width">
    <SideSheet.Header>
      <Title :level="2" size="lg">Width {{ width }}</Title>
    </SideSheet.Header>
    <SideSheet.Body>
      <Text>Except with the full width, a strip of the page stays visible on small screens.</Text>
    </SideSheet.Body>
  </SideSheet>
</template>
