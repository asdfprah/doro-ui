<script setup lang="ts">
import { ref } from 'vue'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { Text } from '@/components/ui/Typography'

const open = ref(false)
</script>

<template>
  <Button @click="open = !open">{{ open ? 'Hide' : 'Show' }} cookie notice</Button>
  <BottomSheet v-model:open="open" :modal="false" :draggable="false" aria-label="Cookie notice">
    <BottomSheet.Body>
      <Text>We use cookies to keep you signed in. The page stays usable meanwhile.</Text>
    </BottomSheet.Body>
    <BottomSheet.Footer>
      <Button variant="ghost" @click="open = false">Settings</Button>
      <Button @click="open = false">Accept</Button>
    </BottomSheet.Footer>
  </BottomSheet>
</template>
