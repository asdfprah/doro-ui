<script setup lang="ts">
/**
 * Native multi-line text input with the same look as the Input. With `autosize` it grows and
 * shrinks with its content between a minimum and a maximum number of rows; otherwise it uses
 * `rows` and the user can resize it vertically. It takes its id, help texts, error and required
 * and disabled states from a surrounding form field.
 */
import { computed, nextTick, onMounted, useAttrs, useTemplateRef, watch } from 'vue'
import { useAutosize } from '@doro/composables/useAutosize'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import { textareaVariants } from './textarea.variants'
import type { TextareaProps } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TextareaProps>(), {
  size: 'md',
  minRows: 2,
  maxRows: undefined,
  class: undefined,
})

const [model, modifiers] = defineModel<string, 'trim'>({ default: '' })

const attrs = useAttrs()
const field = useFormField()
const textarea = useTemplateRef<HTMLTextAreaElement>('textarea')
const resize = useAutosize(textarea, {
  enabled: () => props.autosize,
  minRows: () => props.minRows,
  maxRows: () => props.maxRows,
})
let lastEmitted: string | undefined

const isDisabled = computed(() => props.disabled || field?.state.value.disabled || false)
const invalid = computed(
  () =>
    field?.state.value.invalid ||
    attrs['aria-invalid'] === true ||
    attrs['aria-invalid'] === 'true',
)

const textareaAttrs = computed(() => ({
  id: field?.state.value.controlId,
  required: field?.state.value.required || undefined,
  'aria-describedby': field?.state.value.describedBy,
  'aria-invalid': field?.state.value.invalid || undefined,
  ...attrs,
  rows: props.autosize ? props.minRows : (attrs.rows as number | string | undefined),
}))

/**
 * Writes a model value into the textarea and adjusts its height.
 * @param {string} value Model value.
 * @returns {void}
 */
function sync(value: string): void {
  if (textarea.value) textarea.value.value = value
  resize()
}

/**
 * Updates the model after an edit and adjusts the height, without writing the value back while
 * the user types.
 * @param {Event} event Input event.
 * @returns {void}
 */
function onInput(event: Event): void {
  const text = (event.target as HTMLTextAreaElement).value
  const value = modifiers.trim ? text.trim() : text
  lastEmitted = value
  model.value = value
  resize()
}

/**
 * Shows the trimmed value once the user leaves the textarea, as native `v-model.trim` does.
 * @returns {void}
 */
function onChange(): void {
  if (modifiers.trim) sync(model.value)
}

/**
 * Moves the focus to the textarea.
 * @returns {void}
 */
function focus(): void {
  textarea.value?.focus()
}

onMounted(() => sync(model.value))
watch(model, async (value) => {
  if (value === lastEmitted) return
  await nextTick()
  sync(value)
})

defineExpose({ focus, textarea })
</script>

<template>
  <textarea
    ref="textarea"
    v-bind="textareaAttrs"
    :disabled="isDisabled"
    :readonly="readonly"
    :data-invalid="invalid || undefined"
    :data-disabled="isDisabled || undefined"
    :data-readonly="readonly || undefined"
    :class="cn(textareaVariants({ size, autosize }), props.class)"
    @input="onInput"
    @change="onChange"
  />
</template>
