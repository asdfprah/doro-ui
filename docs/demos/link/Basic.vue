<script setup lang="ts">
import { Link } from '@/components/ui/Link'
</script>

<template>
  <div class="flex flex-col gap-3">
    <p>
      Read the <Link href="#usage">usage guide</Link> or check the
      <Link href="#api" color="neutral" underline="hover">API reference</Link>.
    </p>
    <div class="flex flex-wrap gap-4">
      <Link href="#" color="secondary">Secondary</Link>
      <Link href="#" color="accent">Accent</Link>
      <Link href="#" color="danger">Danger</Link>
      <Link href="#" color="success">Success</Link>
      <Link href="#" underline="none">No underline</Link>
    </div>
  </div>
</template>
