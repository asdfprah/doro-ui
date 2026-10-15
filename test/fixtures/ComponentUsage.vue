<script setup lang="ts">
/**
 * Type-checked usage of the registry components with native attributes, as a project with
 * strict templates would write it.
 */
import Button from '@doro/components/Button/Button.vue'
import ButtonGroup from '@doro/components/ButtonGroup/ButtonGroup.vue'
import Spinner from '@doro/components/Spinner/Spinner.vue'
import Chip from '@doro/components/Chip/Chip.vue'
</script>

<template>
  <ButtonGroup aria-label="Guardar" variant="outline" class="w-full">
    <Button id="save" form="profile" aria-describedby="hint" type="submit" loading>Guardar</Button>
    <Button size="icon" aria-label="Más acciones" title="Más" />
  </ButtonGroup>
  <Spinner aria-live="polite" size="lg" />
  <Chip color="success" variant="outline" size="sm" title="Estado" :class="{ 'ms-2': true }">
    Activo
  </Chip>
</template>
