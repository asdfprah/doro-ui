<script setup lang="ts" generic="T extends InputModel = string">
/**
 * Native text input with prefix and suffix slots, sizes and an optional mask. Its model is text,
 * or a number for `type="number"` and the `.number` modifier. Clicking the prefix or suffix area
 * focuses the input unless a control there was clicked. It takes its id, help texts, error and
 * required and disabled states from a surrounding form field.
 */
import { computed, onMounted, useAttrs, useTemplateRef, watch } from 'vue'
import { useFormField } from '@doro/composables/useFormField'
import { useMask } from '@doro/composables/useMask'
import { cn } from '@doro/lib/cn'
import { inputVariants } from './input.variants'
import type { InputModel, InputProps, InputSlots } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<InputProps>(), {
  type: 'text',
  size: 'md',
  mask: undefined,
  class: undefined,
})

const [model, modifiers] = defineModel<T, 'trim' | 'number'>({
  default: () => '' as NonNullable<T>,
})

defineSlots<InputSlots>()

const attrs = useAttrs()
const field = useFormField()
const input = useTemplateRef<HTMLInputElement>('input')
const masked = useMask(input, () => props.mask)
let lastEmitted: unknown

const nativeType = computed(() =>
  props.mask && (props.type === 'number' || props.type === 'email') ? 'text' : props.type,
)
const isDisabled = computed(() => props.disabled || field?.state.value.disabled || false)
const invalid = computed(
  () =>
    field?.state.value.invalid ||
    attrs['aria-invalid'] === true ||
    attrs['aria-invalid'] === 'true',
)

const inputAttrs = computed(() => ({
  id: field?.state.value.controlId,
  required: field?.state.value.required || undefined,
  'aria-describedby': field?.state.value.describedBy,
  'aria-invalid': field?.state.value.invalid || undefined,
  ...attrs,
}))

const styles = computed(() => inputVariants({ size: props.size }))

/**
 * Converts the input text into the model value, applying the modifiers and the number type.
 * @param {string} text Text, raw or formatted when a mask is set.
 * @returns {T} Model value.
 */
function toModel(text: string): T {
  let value: InputModel = modifiers.trim ? text.trim() : text
  if (props.type === 'number' || modifiers.number) {
    const number = Number(value)
    if (value === '') value = props.type === 'number' ? null : ''
    else if (!Number.isNaN(number)) value = number
  }
  return value as T
}

/**
 * Updates the model from the input text and remembers it, so the change is not written back
 * into the input while the user types.
 * @param {string} text Text, raw or formatted when a mask is set.
 * @returns {void}
 */
function commit(text: string): void {
  const value = toModel(text)
  lastEmitted = value
  model.value = value
}

/**
 * Updates the model after an edit, formatting the text first when a mask is set.
 * @param {Event} event Input event.
 * @returns {void}
 */
function onInput(event: Event): void {
  if (!props.mask) {
    commit((event.target as HTMLInputElement).value)
    return
  }
  const result = masked.handleInput(event)
  if (result) commit(props.mask.output === 'raw' ? result.raw : result.formatted)
}

/**
 * Formats the text an input method finished composing.
 * @param {Event} event Composition end event.
 * @returns {void}
 */
function onCompositionEnd(event: Event): void {
  if (!props.mask) return
  const result = masked.onCompositionEnd(event)
  if (result) commit(props.mask.output === 'raw' ? result.raw : result.formatted)
}

/**
 * Shows the trimmed value once the user leaves the input, as native `v-model.trim` does.
 * @returns {void}
 */
function onChange(): void {
  if (modifiers.trim) masked.sync(model.value)
}

/**
 * Focuses the input when the prefix or suffix area is clicked outside its controls.
 * @param {MouseEvent} event Click event.
 * @returns {void}
 */
function focusInput(event: MouseEvent): void {
  const target = event.target as Element
  if (target.closest('button, a, input, select, textarea, [tabindex]')) return
  input.value?.focus()
}

/**
 * Moves the focus to the input.
 * @returns {void}
 */
function focus(): void {
  input.value?.focus()
}

onMounted(() => masked.sync(model.value))
watch(model, (value) => {
  if (value !== lastEmitted) masked.sync(value)
})
watch(
  () => props.mask,
  () => masked.sync(model.value),
)

defineExpose({ focus, input })
</script>

<template>
  <div
    :data-invalid="invalid || undefined"
    :data-disabled="isDisabled || undefined"
    :data-readonly="readonly || undefined"
    :class="cn(styles.root(), props.class)"
    @click="focusInput"
  >
    <span v-if="$slots.prefix" :class="styles.affix()"><slot name="prefix" /></span>
    <input
      ref="input"
      :type="nativeType"
      v-bind="inputAttrs"
      :disabled="isDisabled"
      :readonly="readonly"
      :class="styles.input()"
      @input="onInput"
      @change="onChange"
      @compositionstart="masked.onCompositionStart"
      @compositionend="onCompositionEnd"
    />
    <span v-if="$slots.suffix" :class="styles.affix()"><slot name="suffix" /></span>
  </div>
</template>
