<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { Table } from '@/components/ui/Table'

const loading = ref(false)
const products = ref<Array<{ id: number; name: string; stock: number }>>([])

/**
 * Simulates loading the products from a server.
 * @returns {Promise<void>} Resolves once the products are loaded.
 */
async function load(): Promise<void> {
  loading.value = true
  products.value = []
  await new Promise((resolve) => setTimeout(resolve, 1200))
  products.value = [
    { id: 1, name: 'Keyboard', stock: 12 },
    { id: 2, name: 'Mouse', stock: 30 },
  ]
  loading.value = false
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <Button class="self-start" size="sm" variant="outline" :loading="loading" @click="load">
      Load products
    </Button>
    <Table aria-label="Products" :aria-busy="loading || undefined">
      <Table.Head>
        <Table.Row>
          <Table.Header>Product</Table.Header>
          <Table.Header class="text-right">Stock</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row v-if="loading">
          <Table.Data :colspan="2" class="py-8">
            <span class="flex justify-center"><Spinner label="Loading products" /></span>
          </Table.Data>
        </Table.Row>
        <Table.Row v-else-if="!products.length">
          <Table.Data :colspan="2" class="py-8 text-center text-muted-foreground">
            No products yet.
          </Table.Data>
        </Table.Row>
        <Table.Row v-for="product in products" v-else :key="product.id">
          <Table.Data>{{ product.name }}</Table.Data>
          <Table.Data class="text-right tabular-nums">{{ product.stock }}</Table.Data>
        </Table.Row>
      </Table.Body>
    </Table>
  </div>
</template>
