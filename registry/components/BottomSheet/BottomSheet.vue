<script setup lang="ts">
/**
 * Panel that slides up from the bottom edge, built on the native `<dialog>` element. Its height
 * follows the content up to 90% of the screen, with room for the iOS home indicator, and it can
 * be dismissed by dragging its handle or header down. As a modal it shows a backdrop, makes the
 * page inert and locks the page scroll; as a non-modal sheet it stays over a page that remains
 * usable. Compose it with `BottomSheet.Header`, `BottomSheet.Body` and `BottomSheet.Footer`.
 */
import { useTemplateRef } from 'vue'
import { useDialog } from '@doro/composables/useDialog'
import { cn } from '@doro/lib/cn'
import { bottomSheetVariants } from './bottom-sheet.variants'
import { useSheetDrag } from './use-sheet-drag'
import type { BottomSheetEmits, BottomSheetProps, BottomSheetSlots } from './types'

const props = withDefaults(defineProps<BottomSheetProps>(), {
  modal: true,
  draggable: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  closeLabel: 'Close',
  class: undefined,
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<BottomSheetEmits>()

defineSlots<BottomSheetSlots>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const styles = bottomSheetVariants()

const { rendered, state, labelledBy, listeners, requestClose } = useDialog(dialog, open, {
  modal: () => props.modal,
  closeOnBackdrop: () => props.closeOnBackdrop,
  closeOnEscape: () => props.closeOnEscape,
  closeLabel: () => props.closeLabel,
  /**
   * Reports how the user closed the sheet.
   * @param {import('./types').BottomSheetCloseReason} reason How it was closed.
   * @returns {void}
   */
  onClose: (reason) => emit('close', reason),
  /**
   * Reports that the closing animation ended and the content was unmounted.
   * @returns {void}
   */
  onClosed: () => emit('closed'),
})

const drag = useSheetDrag(dialog, {
  enabled: () => props.draggable,
  /**
   * Closes the sheet after a drag gesture.
   * @returns {void}
   */
  onDismiss: () => requestClose('drag'),
})
</script>

<template>
  <dialog
    v-if="rendered"
    ref="dialog"
    :data-state="state"
    :data-dragging="drag.dragging.value || undefined"
    :aria-labelledby="labelledBy"
    :class="cn(styles.dialog(), props.class)"
    :style="drag.style.value"
    v-on="listeners"
    @pointerdown="drag.onPointerdown"
  >
    <div v-if="draggable" data-sheet-drag aria-hidden="true" :class="styles.handle()">
      <span :class="styles.bar()" />
    </div>
    <slot />
  </dialog>
</template>
