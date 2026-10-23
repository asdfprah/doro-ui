<script setup lang="ts">
import { Link } from '@/components/ui/Link'
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Link href="#" appearance="button">Get started</Link>
    <Link href="#" appearance="button" variant="outline" color="neutral">Documentation</Link>
    <Link href="https://github.com" appearance="button" variant="ghost" size="sm" external>
      GitHub
    </Link>
  </div>
</template>
