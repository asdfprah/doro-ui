<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { SideSheet } from '@/components/ui/SideSheet'
import { Text, Title } from '@/components/ui/Typography'

const open = ref(false)
const clicks = ref(0)
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button @click="open = !open">{{ open ? 'Hide' : 'Show' }} help</Button>
    <Button variant="outline" @click="clicks++">The page still works ({{ clicks }})</Button>
  </div>
  <SideSheet v-model:open="open" side="end" width="sm" :modal="false">
    <SideSheet.Header>
      <Title :level="2" size="lg">Help</Title>
    </SideSheet.Header>
    <SideSheet.Body>
      <Text>A non-modal sheet floats over the page without a backdrop or scroll lock.</Text>
    </SideSheet.Body>
  </SideSheet>
</template>
