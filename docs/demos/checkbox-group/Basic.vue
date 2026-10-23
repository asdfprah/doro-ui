<script setup lang="ts">
import { ref } from 'vue'
import { CheckboxGroup } from '@/components/ui/CheckboxGroup'
import { FormField } from '@/components/ui/FormField'

const channels = ref<string[]>(['email'])
</script>

<template>
  <FormField label="Notify me by" description="Choose one or more channels.">
    <CheckboxGroup v-model="channels" name="channels">
      <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
      <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>
      <CheckboxGroup.Item value="push">Push notifications</CheckboxGroup.Item>
    </CheckboxGroup>
  </FormField>
  <p class="mt-3 text-sm text-muted-foreground">Selected: {{ channels.join(', ') || 'none' }}</p>
</template>
