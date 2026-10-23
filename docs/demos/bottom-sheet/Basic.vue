<script setup lang="ts">
import { ref } from 'vue'
import { BottomSheet, type BottomSheetCloseReason } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { Text, Title } from '@/components/ui/Typography'

const open = ref(false)
const lastReason = ref<BottomSheetCloseReason | null>(null)
const actions = ['Copy link', 'Send by email', 'Share to chat']
</script>

<template>
  <div class="flex flex-col gap-3">
    <Button class="self-start" @click="open = true">Share</Button>
    <Text size="sm" tone="muted">Last closed by: {{ lastReason ?? 'none yet' }}</Text>
  </div>
  <BottomSheet v-model:open="open" @close="(reason) => (lastReason = reason)">
    <BottomSheet.Header>
      <Title :level="2" size="lg">Share</Title>
    </BottomSheet.Header>
    <BottomSheet.Body class="flex flex-col gap-1">
      <Button
        v-for="action in actions"
        :key="action"
        variant="ghost"
        color="neutral"
        class="justify-start"
        @click="open = false"
      >
        {{ action }}
      </Button>
    </BottomSheet.Body>
  </BottomSheet>
</template>
