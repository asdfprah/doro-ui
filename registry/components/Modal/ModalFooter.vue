<script setup lang="ts">
/**
 * Bottom section of a modal for its actions, aligned to the end and wrapping on small screens.
 */
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { modalVariants } from './modal.variants'
import type { ModalSectionProps, ModalSectionSlots } from './types'

const props = withDefaults(defineProps<ModalSectionProps>(), { class: undefined })

defineSlots<ModalSectionSlots>()

useDialogContext('Modal.Footer', 'Modal')
const styles = modalVariants()
</script>

<template>
  <footer :class="cn(styles.footer(), props.class)"><slot /></footer>
</template>
