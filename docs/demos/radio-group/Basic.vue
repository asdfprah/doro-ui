<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { RadioGroup } from '@/components/ui/RadioGroup'

const plan = ref<'free' | 'pro' | 'team'>('free')
</script>

<template>
  <FormField label="Plan" description="You can change it at any time." required>
    <RadioGroup v-model="plan">
      <RadioGroup.Item value="free">Free</RadioGroup.Item>
      <RadioGroup.Item value="pro">Pro</RadioGroup.Item>
      <RadioGroup.Item value="team" disabled>Team (coming soon)</RadioGroup.Item>
    </RadioGroup>
  </FormField>
  <p class="mt-3 text-sm text-muted-foreground">Selected: {{ plan }}</p>
</template>
