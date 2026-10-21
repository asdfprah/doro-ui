<script setup lang="ts">
/**
 * Shows the dialogs requested with `alert`, `confirm` and `prompt`, one at a time and in order.
 * Mount it once in the app. Dialogs use the `alertdialog` role; destructive confirmations focus
 * the cancel button first, and Escape or a backdrop click cancel. The props set the default button
 * texts.
 */
import {
  computed,
  onBeforeUnmount,
  ref,
  useId,
  watch,
  type FunctionalComponent,
  type VNodeChild,
} from 'vue'
import Button from '@doro/components/Button/Button.vue'
import FormField from '@doro/components/FormField/FormField.vue'
import Input from '@doro/components/Input/Input.vue'
import Modal from '@doro/components/Modal/Modal.vue'
import ModalBody from '@doro/components/Modal/ModalBody.vue'
import ModalFooter from '@doro/components/Modal/ModalFooter.vue'
import ModalHeader from '@doro/components/Modal/ModalHeader.vue'
import type { ModalCloseReason } from '@doro/components/Modal/types'
import Text from '@doro/components/Typography/Text.vue'
import Title from '@doro/components/Typography/Title.vue'
import { registerHost } from './confirm'
import type { ConfirmHostProps, DialogCancelReason, DialogRequest } from './types'

const props = withDefaults(defineProps<ConfirmHostProps>(), {
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  okLabel: 'OK',
})

/**
 * Renders the custom content of a dialog.
 * @param {{ render: () => VNodeChild }} contentProps Render function given by the caller.
 * @returns {VNodeChild} Rendered content.
 */
const CustomContent: FunctionalComponent<{ render: () => VNodeChild }> = (contentProps) =>
  contentProps.render()

const { current, unregister } = registerHost()
const shown = ref<DialogRequest>()
const open = ref(false)
const value = ref('')
const error = ref<string | null>(null)
const messageId = useId()
let settled = false

const options = computed(() => shown.value?.options ?? {})
const kind = computed(() => shown.value?.kind ?? 'confirm')
const danger = computed(() => options.value.color === 'danger')
const mainLabel = computed(() =>
  kind.value === 'alert'
    ? (options.value.confirmLabel ?? props.okLabel)
    : (options.value.confirmLabel ?? props.confirmLabel),
)

/**
 * Starts showing a queued dialog.
 * @param {DialogRequest} request Dialog to show.
 * @returns {void}
 */
function show(request: DialogRequest): void {
  shown.value = request
  value.value = request.options.defaultValue ?? ''
  error.value = null
  settled = false
  open.value = true
}

/**
 * Accepts the dialog, validating the prompt value first.
 * @returns {void}
 */
function accept(): void {
  const request = shown.value
  if (!request || settled) return
  if (request.kind === 'prompt') {
    const message = request.options.validate?.(value.value)
    if (message) {
      error.value = message
      return
    }
  }
  settled = true
  open.value = false
  request.resolve(request.kind === 'prompt' ? value.value : undefined)
}

/**
 * Dismisses the dialog: alerts resolve, confirms and prompts reject.
 * @param {DialogCancelReason} reason How it was dismissed.
 * @returns {void}
 */
function dismiss(reason: DialogCancelReason): void {
  const request = shown.value
  if (!request || settled) return
  settled = true
  open.value = false
  if (request.kind === 'alert') request.resolve(undefined)
  else request.cancel(reason)
}

/**
 * Maps how the modal was closed to a dismissal.
 * @param {ModalCloseReason} reason How the modal was closed.
 * @returns {void}
 */
function onModalClose(reason: ModalCloseReason): void {
  dismiss(reason === 'button' ? 'cancel' : reason)
}

/**
 * Shows the next queued dialog once the previous one finished closing.
 * @returns {void}
 */
function onClosed(): void {
  shown.value = undefined
  if (current.value) show(current.value)
}

watch(
  current,
  (request) => {
    if (request && !shown.value) show(request)
  },
  { immediate: true },
)

onBeforeUnmount(unregister)
</script>

<template>
  <Modal
    v-model:open="open"
    role="alertdialog"
    :size="options.size ?? 'sm'"
    :aria-label="options.title ? undefined : (options.message ?? mainLabel)"
    :aria-describedby="options.message ? messageId : undefined"
    @close="onModalClose"
    @closed="onClosed"
  >
    <form v-if="shown" class="contents" @submit.prevent="accept">
      <ModalHeader v-if="options.title" :closable="false">
        <Title :level="2" size="lg">{{ options.title }}</Title>
      </ModalHeader>
      <ModalBody :class="['flex flex-col gap-4', { 'pt-6': !options.title }]">
        <Text v-if="options.message" :id="messageId" size="sm" tone="muted">
          {{ options.message }}
        </Text>
        <CustomContent v-if="options.content" :render="options.content" />
        <FormField v-if="kind === 'prompt'" :label="options.label" :error="error">
          <Input
            v-model="value"
            :type="options.type ?? 'text'"
            :placeholder="options.placeholder"
            autofocus
          />
        </FormField>
      </ModalBody>
      <ModalFooter>
        <Button
          v-if="kind !== 'alert'"
          variant="ghost"
          color="neutral"
          :autofocus="(danger && kind === 'confirm') || undefined"
          @click="dismiss('cancel')"
        >
          {{ options.cancelLabel ?? cancelLabel }}
        </Button>
        <Button
          type="submit"
          :color="options.color ?? 'primary'"
          :autofocus="(!danger && kind !== 'prompt') || undefined"
        >
          {{ mainLabel }}
        </Button>
      </ModalFooter>
    </form>
  </Modal>
</template>
