<script setup lang="ts">
import { computed, ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { validate, type ValidationError } from '@/lib/validator'

const username = ref('')
const touched = ref(false)

const messages: Record<string, (params: string[]) => string> = {
  required: () => 'Enter a username',
  alpha_dash: () => 'Use only letters, hyphens and underscores',
  min_length: ([min]) => `Use at least ${min} characters`,
  max_length: ([max]) => `Use at most ${max} characters`,
  not_admin: () => 'That username is reserved',
}

const result = computed(() =>
  validate(username.value, 'required|alpha_dash|min_length:3|max_length:16|not_admin', {
    rules: { not_admin: (value) => String(value).toLowerCase() !== 'admin' },
  }),
)

/**
 * Turns the first failed rule into a message.
 * @param {ValidationError | undefined} error Failed rule.
 * @returns {string | null} Message, or null when every rule passed.
 */
function toMessage(error: ValidationError | undefined): string | null {
  return error ? (messages[error.rule]?.(error.params) ?? 'Invalid value') : null
}

const error = computed(() => (touched.value ? toMessage(result.value.errors[0]) : null))
</script>

<template>
  <FormField
    label="Username"
    description="3 to 16 letters, hyphens or underscores"
    :error="error"
    required
  >
    <Input v-model="username" autocomplete="username" @blur="touched = true" />
  </FormField>
</template>
