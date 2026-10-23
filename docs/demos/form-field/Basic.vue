<script setup lang="ts">
import { computed, ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'

const username = ref('')
const error = computed(() =>
  username.value.length > 0 && username.value.length < 3 ? 'Use at least 3 characters' : null,
)
</script>

<template>
  <div class="flex max-w-sm flex-col gap-4">
    <FormField
      label="Username"
      description="Letters, numbers and underscores."
      :error="error"
      required
    >
      <Input v-model.trim="username" autocomplete="username" />
    </FormField>
    <FormField label="Organization" description="Managed by your administrator." disabled>
      <Input model-value="Acme Inc." />
    </FormField>
  </div>
</template>
