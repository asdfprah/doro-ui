<script setup lang="ts">
import { Button } from '@/components/ui/Button'
import { ButtonGroup } from '@/components/ui/ButtonGroup'
</script>

<template>
  <ButtonGroup aria-label="Document actions" orientation="vertical" variant="outline">
    <Button>Edit</Button>
    <Button>Duplicate</Button>
    <Button color="danger">Delete</Button>
  </ButtonGroup>
</template>
