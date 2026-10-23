<script setup lang="ts">
/**
 * Main section of a modal; it scrolls on its own when the content is taller than the screen,
 * keeping the header and footer in view.
 */
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { modalVariants } from './modal.variants'
import type { ModalSectionProps, ModalSectionSlots } from './types'

const props = withDefaults(defineProps<ModalSectionProps>(), { class: undefined })

defineSlots<ModalSectionSlots>()

useDialogContext('Modal.Body', 'Modal')
const styles = modalVariants()
</script>

<template>
  <div :class="cn(styles.body(), props.class)"><slot /></div>
</template>
