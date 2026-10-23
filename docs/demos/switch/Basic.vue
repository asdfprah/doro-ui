<script setup lang="ts">
import { ref } from 'vue'
import { Switch } from '@/components/ui/Switch'

const wifi = ref(true)
const bluetooth = ref(false)
</script>

<template>
  <div class="flex flex-col gap-3">
    <Switch v-model="wifi">Wi-Fi</Switch>
    <Switch v-model="bluetooth" label-position="start">Bluetooth</Switch>
    <p class="text-sm text-muted-foreground">
      Wi-Fi {{ wifi ? 'on' : 'off' }}, Bluetooth {{ bluetooth ? 'on' : 'off' }}
    </p>
  </div>
</template>
