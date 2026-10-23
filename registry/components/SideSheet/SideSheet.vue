<script setup lang="ts">
/**
 * Panel that slides from the start or end edge, built on the native `<dialog>` element. As a
 * modal it shows a backdrop, makes the page inert, keeps the focus inside and locks the page
 * scroll; as a non-modal sheet it floats over a page that stays usable. It closes with Escape and
 * backdrop clicks unless disabled, animates in and out (instantly with reduced motion) and
 * unmounts its content once closed. Compose it with `SideSheet.Header`, `SideSheet.Body` and
 * `SideSheet.Footer`.
 */
import { computed, useTemplateRef } from 'vue'
import { useDialog } from '@doro/composables/useDialog'
import { cn } from '@doro/lib/cn'
import { sideSheetVariants } from './side-sheet.variants'
import type { SideSheetEmits, SideSheetProps, SideSheetSlots, SideSheetWidthPreset } from './types'

const PRESETS: readonly string[] = ['sm', 'md', 'lg', 'xl', 'full']

const props = withDefaults(defineProps<SideSheetProps>(), {
  side: 'start',
  width: 'md',
  modal: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  closeLabel: 'Close',
  class: undefined,
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<SideSheetEmits>()

defineSlots<SideSheetSlots>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')

const { rendered, state, labelledBy, listeners } = useDialog(dialog, open, {
  modal: () => props.modal,
  closeOnBackdrop: () => props.closeOnBackdrop,
  closeOnEscape: () => props.closeOnEscape,
  closeLabel: () => props.closeLabel,
  /**
   * Reports how the user closed the sheet.
   * @param {import('./types').SideSheetCloseReason} reason How it was closed.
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

const isPreset = computed(() => PRESETS.includes(props.width))

const classes = computed(() =>
  cn(
    sideSheetVariants({
      side: props.side,
      width: isPreset.value ? (props.width as SideSheetWidthPreset) : 'custom',
    }).dialog(),
    props.class,
  ),
)

const style = computed(() => (isPreset.value ? undefined : { '--side-sheet-width': props.width }))
</script>

<template>
  <dialog
    v-if="rendered"
    ref="dialog"
    :data-state="state"
    :data-side="side"
    :aria-labelledby="labelledBy"
    :class="classes"
    :style="style"
    v-on="listeners"
  >
    <slot />
  </dialog>
</template>
