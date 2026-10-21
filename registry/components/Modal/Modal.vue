<script setup lang="ts">
/**
 * Modal dialog built on the native `<dialog>` element: it sits above the page, makes the rest of
 * the page inert, keeps the focus inside and returns it to the element that opened it. It locks
 * the page scroll, animates in and out (instantly with reduced motion), closes with Escape and
 * backdrop clicks unless disabled, and unmounts its content once closed. Compose it with
 * `Modal.Header`, `Modal.Body` and `Modal.Footer`.
 */
import { computed, nextTick, provide, ref, useId, useTemplateRef, watch } from 'vue'
import { useScrollLock } from '@doro/composables/useScrollLock'
import { cn } from '@doro/lib/cn'
import { waitForTransition } from '@doro/lib/transition'
import { modalKey } from './modal-context'
import { modalVariants } from './modal.variants'
import type { ModalCloseReason, ModalEmits, ModalProps, ModalSlots } from './types'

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
const rendered = ref(false)
const state = ref<'open' | 'closed'>('closed')
const hasHeader = ref(false)
const titleId = useId()

useScrollLock(rendered)

/**
 * Mounts the dialog, shows it as modal and starts the enter animation.
 * @returns {Promise<void>} Resolves once the dialog is shown.
 */
async function show(): Promise<void> {
  rendered.value = true
  await nextTick()
  const element = dialog.value
  if (!element || !open.value) return
  if (!element.open) element.showModal()
  element.getBoundingClientRect()
  state.value = 'open'
}

/**
 * Starts the leave animation and, once it ends, closes and unmounts the dialog unless it was
 * reopened meanwhile.
 * @returns {Promise<void>} Resolves once the dialog is unmounted.
 */
async function hide(): Promise<void> {
  if (!rendered.value) return
  state.value = 'closed'
  await nextTick()
  await waitForTransition(dialog.value)
  if (open.value) return
  dialog.value?.close()
  rendered.value = false
}

/**
 * Closes the modal on behalf of the user.
 * @param {ModalCloseReason} reason How the user closed it.
 * @returns {void}
 */
function requestClose(reason: ModalCloseReason): void {
  open.value = false
  emit('close', reason)
}

/**
 * Handles Escape: the native close is replaced by the animated one, or ignored when disabled.
 * @param {Event} event Cancel event of the dialog.
 * @returns {void}
 */
function onCancel(event: Event): void {
  event.preventDefault()
  if (props.closeOnEscape) requestClose('escape')
}

/**
 * Keeps the model in sync when the browser closes the dialog on its own.
 * @returns {void}
 */
function onNativeClose(): void {
  if (!open.value) return
  state.value = 'closed'
  rendered.value = false
  requestClose('escape')
}

/**
 * Closes the modal when the click lands on the backdrop, outside the dialog box.
 * @param {MouseEvent} event Click event.
 * @returns {void}
 */
function onClick(event: MouseEvent): void {
  const element = dialog.value
  if (!props.closeOnBackdrop || !element || event.target !== element) return
  const box = element.getBoundingClientRect()
  const outside =
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  if (outside) requestClose('backdrop')
}

provide(modalKey, {
  titleId,
  closeLabel: computed(() => props.closeLabel),
  /**
   * Closes the modal from its close button.
   * @returns {void}
   */
  close: () => requestClose('button'),
  /**
   * Tells the modal whether a header names it.
   * @param {boolean} present Whether a header is mounted.
   * @returns {void}
   */
  setHasHeader: (present: boolean) => {
    hasHeader.value = present
  },
})

watch(open, (value) => (value ? show() : hide()), { immediate: true })
</script>

<template>
  <dialog
    v-if="rendered"
    ref="dialog"
    :data-state="state"
    :aria-labelledby="hasHeader ? titleId : undefined"
    :class="cn(modalVariants({ size }).dialog(), props.class)"
    @cancel="onCancel"
    @close="onNativeClose"
    @click="onClick"
  >
    <slot />
  </dialog>
</template>
