<script setup lang="ts">
import { Table } from '@/components/ui/Table'

const events = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  time: `10:${String(index * 3).padStart(2, '0')}`,
  message: `Job ${index + 1} finished`,
}))
</script>

<template>
  <Table size="sm" sticky-header container-class="max-h-64" aria-label="Activity log">
    <Table.Head>
      <Table.Row>
        <Table.Header class="w-20">Time</Table.Header>
        <Table.Header>Event</Table.Header>
      </Table.Row>
    </Table.Head>
    <Table.Body>
      <Table.Row v-for="event in events" :key="event.id">
        <Table.Data class="tabular-nums text-muted-foreground">{{ event.time }}</Table.Data>
        <Table.Data>{{ event.message }}</Table.Data>
      </Table.Row>
    </Table.Body>
  </Table>
</template>
