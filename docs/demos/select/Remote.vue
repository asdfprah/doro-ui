<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Select } from '@/components/ui/Select'

interface User {
  id: number
  name: string
}

const people = ['Ana Pérez', 'Bruno Díaz', 'Carla Soto', 'Diego Rojas', 'Elena Vidal']
const allUsers: User[] = people.map((name, index) => ({ id: index + 1, name }))

const userId = ref<number | null>(null)
const users = ref<User[]>([])
const loading = ref(false)

/**
 * Simulates a server search that takes half a second.
 * @param {string} query Text typed by the user.
 * @returns {Promise<void>} Resolves when the options are loaded.
 */
async function search(query: string): Promise<void> {
  loading.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))
  const text = query.toLowerCase()
  users.value = allUsers.filter((user) => user.name.toLowerCase().includes(text))
  loading.value = false
}
</script>

<template>
  <FormField label="Assignee" description="Type to search users." class="max-w-xs">
    <Select
      v-model="userId"
      :options="users"
      option-label="name"
      option-value="id"
      searchable
      remote
      :loading="loading"
      placeholder="Search a user"
      @search="search"
    />
  </FormField>
</template>
