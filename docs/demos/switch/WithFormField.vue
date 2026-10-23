<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Switch } from '@/components/ui/Switch'

const publicProfile = ref(false)
</script>

<template>
  <FormField label="Public profile" description="Anyone with the link can see your name and photo.">
    <Switch v-model="publicProfile" name="public" />
  </FormField>
</template>
