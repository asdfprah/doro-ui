<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { CheckboxGroup } from '@/components/ui/CheckboxGroup'
import { FormField } from '@/components/ui/FormField'
import { SideSheet } from '@/components/ui/SideSheet'
import { Title } from '@/components/ui/Typography'

const open = ref(false)
const categories = ref<string[]>(['books'])
const inStock = ref(true)
</script>

<template>
  <Button @click="open = true">Filters</Button>
  <SideSheet v-model:open="open" side="end">
    <SideSheet.Header>
      <Title :level="2" size="lg">Filters</Title>
    </SideSheet.Header>
    <SideSheet.Body class="flex flex-col gap-6">
      <FormField label="Category">
        <CheckboxGroup v-model="categories">
          <CheckboxGroup.Item value="books">Books</CheckboxGroup.Item>
          <CheckboxGroup.Item value="music">Music</CheckboxGroup.Item>
          <CheckboxGroup.Item value="games">Games</CheckboxGroup.Item>
        </CheckboxGroup>
      </FormField>
      <Checkbox v-model="inStock">Only items in stock</Checkbox>
    </SideSheet.Body>
    <SideSheet.Footer>
      <Button variant="ghost" @click="categories = []">Reset</Button>
      <Button @click="open = false">Apply</Button>
    </SideSheet.Footer>
  </SideSheet>
</template>
