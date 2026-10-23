<script setup lang="ts">
import { Link } from '@/components/ui/Link'
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <Link href="https://vuejs.org" external>Vue documentation</Link>
    <Link href="https://tailwindcss.com" external new-tab-label="(abre en una pestaña nueva)">
      Tailwind CSS
    </Link>
    <Link href="/settings" disabled>Settings</Link>
  </div>
</template>
