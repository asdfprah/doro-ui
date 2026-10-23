<script setup lang="ts">
import { Spinner } from '@/components/ui/Spinner'
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <Spinner size="sm" />
    <Spinner />
    <Spinner size="lg" />
    <Spinner class="text-primary" label="Loading results" />
    <span class="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner size="sm" label="Syncing" />
      Syncing…
    </span>
  </div>
</template>
