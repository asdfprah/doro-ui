<script setup lang="ts">
/**
 * Wraps a form control with its label, help text and error message, and connects them for
 * assistive technologies: the label names the control, the help text and error describe it and
 * an error marks it as invalid. It does not validate; the error comes from the application.
 * Parts without text are not rendered.
 */
import { computed, ref, useId } from 'vue'
import { provideFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import { formFieldVariants } from './form-field.variants'
import type { FormFieldProps, FormFieldSlots } from './types'

const props = withDefaults(defineProps<FormFieldProps>(), {
  label: null,
  description: null,
  error: null,
  id: undefined,
  class: undefined,
})

defineSlots<FormFieldSlots>()

const baseId = useId()
const controlId = computed(() => props.id ?? `${baseId}-control`)
const labelId = `${baseId}-label`
const descriptionId = `${baseId}-description`
const errorId = `${baseId}-error`
const labelable = ref(true)

const hasLabel = computed(() => Boolean(props.label))
const hasDescription = computed(() => Boolean(props.description))
const hasError = computed(() => Boolean(props.error))

provideFormField({
  state: computed(() => ({
    controlId: controlId.value,
    labelId: hasLabel.value ? labelId : undefined,
    describedBy:
      [hasDescription.value && descriptionId, hasError.value && errorId]
        .filter(Boolean)
        .join(' ') || undefined,
    invalid: hasError.value,
    disabled: props.disabled,
    required: props.required,
  })),
  /**
   * Switches the label from `for` to `aria-labelledby`, used by groups of controls.
   * @returns {void}
   */
  markAsGroup: () => {
    labelable.value = false
  },
})

const styles = formFieldVariants()
</script>

<template>
  <div
    :data-invalid="hasError || undefined"
    :data-disabled="disabled || undefined"
    :class="cn(styles.root(), props.class)"
  >
    <label
      v-if="hasLabel"
      :id="labelId"
      :for="labelable ? controlId : undefined"
      :class="styles.label()"
    >
      {{ label }}<span v-if="required" aria-hidden="true" :class="styles.required()">*</span>
    </label>
    <slot />
    <p v-if="hasDescription" :id="descriptionId" :class="styles.description()">
      {{ description }}
    </p>
    <p v-if="hasError" :id="errorId" role="alert" :class="styles.error()">{{ error }}</p>
  </div>
</template>
