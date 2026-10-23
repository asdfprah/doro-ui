<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'

const search = ref('')
const password = ref('')
const visible = ref(false)
const weight = ref('')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <Input v-model="search" type="search" placeholder="Search…" aria-label="Search">
      <template #prefix><span aria-hidden="true">⌕</span></template>
      <template #suffix>
        <Button
          v-if="search"
          size="sm"
          variant="ghost"
          color="neutral"
          aria-label="Clear search"
          @click="search = ''"
        >
          ×
        </Button>
      </template>
    </Input>
    <FormField label="Password">
      <Input
        v-model="password"
        :type="visible ? 'text' : 'password'"
        autocomplete="current-password"
      >
        <template #suffix>
          <Button
            size="sm"
            variant="ghost"
            color="neutral"
            :aria-pressed="visible"
            @click="visible = !visible"
          >
            {{ visible ? 'Hide' : 'Show' }}
          </Button>
        </template>
      </Input>
    </FormField>
    <FormField label="Weight">
      <Input v-model="weight" inputmode="decimal">
        <template #suffix>kg</template>
      </Input>
    </FormField>
  </div>
</template>
