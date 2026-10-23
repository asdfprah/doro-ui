<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Textarea } from '@/components/ui/Textarea'

const message = ref('Type several lines to see the textarea grow.\nIt stops growing at six rows.')
</script>

<template>
  <FormField label="Message" description="Grows from 2 to 6 rows." class="max-w-md">
    <Textarea v-model="message" autosize :min-rows="2" :max-rows="6" />
  </FormField>
</template>
