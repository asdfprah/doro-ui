<script setup lang="ts">
/**
 * Modal dialog built on the native `<dialog>` element: it sits above the page, makes the rest of
 * the page inert, keeps the focus inside and returns it to the element that opened it. It locks
 * the page scroll, animates in and out (instantly with reduced motion), closes with Escape and
 * backdrop clicks unless disabled, and unmounts its content once closed. Compose it with
 * `Modal.Header`, `Modal.Body` and `Modal.Footer`.
 */
import { useTemplateRef } from 'vue'
import { useDialog } from '@doro/composables/useDialog'
import { cn } from '@doro/lib/cn'
import { modalVariants } from './modal.variants'
import type { ModalEmits, ModalProps, ModalSlots } from './types'

const props = withDefaults(defineProps<ModalProps>(), {
  size: 'md',
  closeOnBackdrop: true,
  closeOnEscape: true,
  closeLabel: 'Close',
  class: undefined,
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<ModalEmits>()

defineSlots<ModalSlots>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')

const { rendered, state, labelledBy, listeners } = useDialog(dialog, open, {
  closeOnBackdrop: () => props.closeOnBackdrop,
  closeOnEscape: () => props.closeOnEscape,
  closeLabel: () => props.closeLabel,
  /**
   * Reports how the user closed the modal.
   * @param {import('./types').ModalCloseReason} reason How it was closed.
   * @returns {void}
   */
  onClose: (reason) => {
    if (reason !== 'drag') emit('close', reason)
  },
  /**
   * Reports that the closing animation ended and the content was unmounted.
   * @returns {void}
   */
  onClosed: () => emit('closed'),
})
</script>

<template>
  <dialog
    v-if="rendered"
    ref="dialog"
    :data-state="state"
    :aria-labelledby="labelledBy"
    :class="cn(modalVariants({ size }).dialog(), props.class)"
    v-on="listeners"
  >
    <slot />
  </dialog>
</template>
