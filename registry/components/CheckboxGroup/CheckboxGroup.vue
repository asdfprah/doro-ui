<script setup lang="ts" generic="T">
/**
 * Groups checkboxes that share one array of selected values. It gives them a common form name,
 * color, size and disabled state, and is named and described by a surrounding form field.
 */
import { computed, provide } from 'vue'
import { checkboxGroupKey } from '@doro/components/Checkbox/checkbox-context'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import { checkboxGroupVariants } from './checkbox-group.variants'
import type { CheckboxGroupProps, CheckboxGroupSlots } from './types'

const props = withDefaults(defineProps<CheckboxGroupProps>(), {
  name: undefined,
  color: undefined,
  size: undefined,
  orientation: 'vertical',
  class: undefined,
})

const model = defineModel<T[]>({ default: () => [] })

defineSlots<CheckboxGroupSlots>()

const field = useFormField()
field?.markAsGroup()

provide(
  checkboxGroupKey,
  computed(() => ({
    /**
     * Tells whether a value is selected.
     * @param {unknown} value Checkbox value.
     * @returns {boolean} True when the value is in the model.
     */
    isSelected: (value: unknown): boolean => model.value.includes(value as T),
    /**
     * Adds or removes a value from the selection.
     * @param {unknown} value Checkbox value.
     * @param {boolean} checked Whether the checkbox is now checked.
     * @returns {void}
     */
    setSelected: (value: unknown, checked: boolean): void => {
      const others = model.value.filter((item) => item !== value)
      model.value = checked ? [...others, value as T] : others
    },
    name: props.name,
    color: props.color,
    size: props.size,
    disabled: props.disabled || (field?.state.value.disabled ?? false),
    invalid: field?.state.value.invalid ?? false,
    describedBy: field?.state.value.describedBy,
  })),
)
</script>

<template>
  <div
    role="group"
    :aria-labelledby="field?.state.value.labelId"
    :aria-describedby="field?.state.value.describedBy"
    :data-orientation="orientation"
    :class="cn(checkboxGroupVariants({ orientation }), props.class)"
  >
    <slot />
  </div>
</template>
