<script setup lang="ts" generic="T extends CheckboxModel = boolean">
/**
 * Native checkbox with theme colors and sizes. Its model is a boolean, or an array of values
 * when several checkboxes share it. It supports the indeterminate state, takes its id, help
 * texts, error and required state from a surrounding form field, and its name, selection, color
 * and size from a surrounding checkbox group.
 */
import { computed, inject, nextTick, onMounted, useAttrs, useTemplateRef, watch } from 'vue'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import { checkboxGroupKey } from './checkbox-context'
import { checkboxVariants } from './checkbox.variants'
import type { CheckboxModel, CheckboxProps, CheckboxSlots } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CheckboxProps>(), {
  value: undefined,
  color: undefined,
  size: undefined,
  class: undefined,
})

const model = defineModel<T>({ default: () => false as T })

defineSlots<CheckboxSlots>()

const attrs = useAttrs()
const group = inject(checkboxGroupKey, null)
const field = useFormField()
const fieldState = computed(() => (group ? null : (field?.state.value ?? null)))
const input = useTemplateRef<HTMLInputElement>('input')

const checked = computed(() => {
  if (group) return group.value.isSelected(props.value)
  if (Array.isArray(model.value)) return model.value.includes(props.value)
  return model.value === true
})

const state = computed(() => {
  if (props.indeterminate) return 'indeterminate'
  return checked.value ? 'checked' : 'unchecked'
})

const isDisabled = computed(
  () => props.disabled || group?.value.disabled || fieldState.value?.disabled || false,
)

const nativeValue = computed(() =>
  typeof props.value === 'string' || typeof props.value === 'number' ? props.value : undefined,
)

const inputAttrs = computed(() => ({
  id: fieldState.value?.controlId,
  name: group?.value.name,
  required: fieldState.value?.required || undefined,
  'aria-describedby': group?.value.describedBy ?? fieldState.value?.describedBy,
  'aria-invalid': group?.value.invalid || fieldState.value?.invalid || undefined,
  ...attrs,
}))

const styles = computed(() =>
  checkboxVariants({
    color: props.color ?? group?.value.color ?? 'primary',
    size: props.size ?? group?.value.size ?? 'md',
  }),
)

/**
 * Makes the native input match the model and the indeterminate prop, which the browser changes
 * on its own when the user clicks.
 * @returns {void}
 */
function syncInput(): void {
  if (!input.value) return
  input.value.indeterminate = props.indeterminate
  input.value.checked = checked.value
}

/**
 * Updates the model, the array or the group selection after the user toggles the input.
 * @param {Event} event Change event of the input.
 * @returns {Promise<void>} Resolves once the input reflects the new state.
 */
async function onChange(event: Event): Promise<void> {
  const next = (event.target as HTMLInputElement).checked
  if (group) {
    group.value.setSelected(props.value, next)
  } else if (Array.isArray(model.value)) {
    const others = model.value.filter((item) => item !== props.value)
    model.value = (next ? [...others, props.value] : others) as T
  } else {
    model.value = next as T
  }
  await nextTick()
  syncInput()
}

watch([() => props.indeterminate, checked], syncInput)
onMounted(syncInput)
</script>

<template>
  <label
    :data-state="state"
    :data-disabled="isDisabled || undefined"
    :class="cn(styles.root(), props.class)"
  >
    <span :class="styles.control()">
      <input
        ref="input"
        type="checkbox"
        v-bind="inputAttrs"
        :value="nativeValue"
        :checked="checked"
        :disabled="isDisabled"
        :class="styles.input()"
        @change="onChange"
      />
      <svg :class="styles.check()" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="m4 8.5 2.5 2.5L12 5.5"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg :class="styles.dash()" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4.5 8h7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </span>
    <span v-if="$slots.default" :class="styles.text()"><slot /></span>
  </label>
</template>
