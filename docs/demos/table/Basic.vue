<script setup lang="ts">
import { computed } from 'vue'
import { Table } from '@/components/ui/Table'

const invoices = [
  { number: 'INV-001', customer: 'Ana Pérez', status: 'Paid', amount: 250 },
  { number: 'INV-002', customer: 'Luis Soto', status: 'Pending', amount: 150 },
  { number: 'INV-003', customer: 'Marta Ríos', status: 'Paid', amount: 350 },
]

const total = computed(() => invoices.reduce((sum, invoice) => sum + invoice.amount, 0))
</script>

<template>
  <Table>
    <Table.Caption>Invoices of October</Table.Caption>
    <Table.Head>
      <Table.Row>
        <Table.Header>Invoice</Table.Header>
        <Table.Header>Customer</Table.Header>
        <Table.Header>Status</Table.Header>
        <Table.Header class="text-right">Amount</Table.Header>
      </Table.Row>
    </Table.Head>
    <Table.Body>
      <Table.Row v-for="invoice in invoices" :key="invoice.number">
        <Table.Header>{{ invoice.number }}</Table.Header>
        <Table.Data>{{ invoice.customer }}</Table.Data>
        <Table.Data>{{ invoice.status }}</Table.Data>
        <Table.Data class="text-right tabular-nums">${{ invoice.amount }}</Table.Data>
      </Table.Row>
    </Table.Body>
    <Table.Foot>
      <Table.Row>
        <Table.Header :colspan="3">Total</Table.Header>
        <Table.Data class="text-right tabular-nums">${{ total }}</Table.Data>
      </Table.Row>
    </Table.Foot>
  </Table>
</template>
