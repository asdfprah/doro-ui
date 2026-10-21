<script setup lang="ts">
/**
 * Top section of a modal. Its content names the modal for assistive technologies, and it shows
 * a close button unless `closable` is false.
 */
import { onBeforeUnmount, onMounted } from 'vue'
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { modalVariants } from './modal.variants'
import type { ModalHeaderProps, ModalSectionSlots } from './types'

const props = withDefaults(defineProps<ModalHeaderProps>(), {
  closable: true,
  class: undefined,
})

defineSlots<ModalSectionSlots>()

const dialog = useDialogContext('Modal.Header', 'Modal')
const styles = modalVariants()

onMounted(() => dialog.setHasHeader(true))
onBeforeUnmount(() => dialog.setHasHeader(false))
</script>

<template>
  <header :class="cn(styles.header(), props.class)">
    <div :id="dialog.titleId" :class="styles.title()"><slot /></div>
    <button
      v-if="closable"
      type="button"
      :aria-label="dialog.closeLabel.value"
      :class="styles.close()"
      @click="dialog.close"
    >
      <svg class="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="m4 4 8 8M12 4l-8 8"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </header>
</template>
