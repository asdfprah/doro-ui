<script setup lang="ts">
import { computed, ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { validate } from '@/lib/validator'

const email = ref('')
const touched = ref(false)

const messages: Record<string, string> = {
  required: 'Enter your email',
  email: 'Enter a valid email address',
}

const error = computed(() => {
  if (!touched.value) return null
  const [failed] = validate(email.value, 'required|email').errors
  return failed ? (messages[failed.rule] ?? 'Invalid value') : null
})
</script>

<template>
  <FormField label="Email" :error="error" required class="max-w-sm">
    <Input v-model.trim="email" type="email" autocomplete="email" @blur="touched = true" />
  </FormField>
</template>
