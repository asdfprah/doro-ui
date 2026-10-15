<script setup lang="ts">
/**
 * On/off switch built on a native checkbox with the `switch` role, so it works with the keyboard,
 * screen readers and forms. The thumb slides when toggled, stretches while pressed and moves
 * instantly when the user prefers reduced motion. It takes its id, help texts, error and
 * required and disabled states from a surrounding form field.
 */
import { computed, nextTick, useAttrs, useTemplateRef } from 'vue'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import { switchVariants } from './switch.variants'
import type { SwitchProps, SwitchSlots } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SwitchProps>(), {
  color: 'primary',
  size: 'md',
  labelPosition: 'end',
  class: undefined,
})

const model = defineModel<boolean>({ default: false })

defineSlots<SwitchSlots>()

const attrs = useAttrs()
const field = useFormField()
const input = useTemplateRef<HTMLInputElement>('input')

const isDisabled = computed(() => props.disabled || field?.state.value.disabled || false)

const inputAttrs = computed(() => ({
  id: field?.state.value.controlId,
  required: field?.state.value.required || undefined,
  'aria-describedby': field?.state.value.describedBy,
  'aria-invalid': field?.state.value.invalid || undefined,
  ...attrs,
}))

const styles = computed(() => switchVariants({ color: props.color, size: props.size }))

/**
 * Updates the model after the user toggles the switch and makes the native input match it, in
 * case the parent does not accept the change.
 * @param {Event} event Change event of the input.
 * @returns {Promise<void>} Resolves once the input reflects the model.
 */
async function onChange(event: Event): Promise<void> {
  model.value = (event.target as HTMLInputElement).checked
  await nextTick()
  if (input.value) input.value.checked = model.value
}
</script>

<template>
  <label
    :data-state="model ? 'on' : 'off'"
    :data-disabled="isDisabled || undefined"
    :class="cn(styles.root(), props.class)"
  >
    <span v-if="$slots.default && labelPosition === 'start'" :class="styles.text()"><slot /></span>
    <span :class="styles.control()">
      <input
        ref="input"
        type="checkbox"
        role="switch"
        v-bind="inputAttrs"
        :checked="model"
        :disabled="isDisabled"
        :class="styles.input()"
        @change="onChange"
      />
      <span :class="styles.thumb()" aria-hidden="true" />
    </span>
    <span v-if="$slots.default && labelPosition === 'end'" :class="styles.text()"><slot /></span>
  </label>
</template>
