<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Textarea } from '@/components/ui/Textarea'

const bio = ref('')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Bio" :description="`${bio.length}/280 characters`">
      <Textarea v-model.trim="bio" :rows="4" :maxlength="280" placeholder="Tell us about you" />
    </FormField>
    <Textarea size="sm" placeholder="Small" aria-label="Small textarea" />
    <Textarea model-value="This text cannot be changed." readonly aria-label="Read only notes" />
  </div>
</template>
