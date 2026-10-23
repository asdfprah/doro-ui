<script setup lang="ts">
import { Table } from '@/components/ui/Table'

const users = [
  { id: 1, name: 'Ana Pérez', email: 'ana@example.com', role: 'Admin' },
  { id: 2, name: 'Luis Soto', email: 'luis@example.com', role: 'Editor' },
  { id: 3, name: 'Marta Ríos', email: 'marta@example.com', role: 'Viewer' },
  { id: 4, name: 'Pablo Díaz', email: 'pablo@example.com', role: 'Editor' },
]
</script>

<template>
  <Table aria-label="Users">
    <Table.Head>
      <Table.Row>
        <Table.Header>Name</Table.Header>
        <Table.Header>Email</Table.Header>
        <Table.Header>Role</Table.Header>
      </Table.Row>
    </Table.Head>
    <Table.Body class="[&>tr:nth-child(even)]:bg-muted/50">
      <Table.Row v-for="user in users" :key="user.id" class="hover:bg-muted">
        <Table.Data class="font-medium">{{ user.name }}</Table.Data>
        <Table.Data class="text-muted-foreground">{{ user.email }}</Table.Data>
        <Table.Data>{{ user.role }}</Table.Data>
      </Table.Row>
    </Table.Body>
  </Table>
</template>
