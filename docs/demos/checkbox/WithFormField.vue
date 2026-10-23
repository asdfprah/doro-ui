<script setup lang="ts">
import { computed, ref } from 'vue'
import { Checkbox } from '@/components/ui/Checkbox'
import { FormField } from '@/components/ui/FormField'

const accepted = ref(false)
const error = computed(() => (accepted.value ? null : 'You must accept the terms to continue'))
</script>

<template>
  <FormField label="Terms" description="Read them before signing up." :error="error" required>
    <Checkbox v-model="accepted">I accept the terms and conditions</Checkbox>
  </FormField>
</template>
