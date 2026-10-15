<script setup lang="ts" generic="T">
/**
 * Group of radios where exactly one option is selected. It owns the selected value and gives its
 * radios a shared form name, so the browser moves between them with the arrow keys, plus a
 * common color, size and disabled state. A surrounding form field names, describes and
 * invalidates the whole group.
 */
import { computed, nextTick, provide, ref, useId } from 'vue'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import { radioGroupKey } from './radio-context'
import { radioGroupVariants } from './radio-group.variants'
import type { RadioGroupProps, RadioGroupSlots } from './types'

const props = withDefaults(defineProps<RadioGroupProps>(), {
  name: undefined,
  color: undefined,
  size: undefined,
  orientation: 'vertical',
  class: undefined,
})

const model = defineModel<T>({ required: true })

defineSlots<RadioGroupSlots>()

const generatedName = useId()
const field = useFormField()
field?.markAsGroup()

const fieldState = computed(() => field?.state.value ?? null)
const revision = ref(0)

provide(
  radioGroupKey,
  computed(() => ({
    name: props.name ?? generatedName,
    /**
     * Tells whether a value is the selected one.
     * @param {unknown} value Radio value.
     * @returns {boolean} True when the value equals the model.
     */
    isSelected: (value: unknown): boolean => model.value === value,
    /**
     * Makes a value the selected one and, once the parent had the chance to accept it, asks the
     * radios to match the model, since the browser unchecks the previous radio on its own.
     * @param {unknown} value Radio value.
     * @returns {Promise<void>} Resolves once the radios are asked to match the model.
     */
    select: async (value: unknown): Promise<void> => {
      model.value = value as T
      await nextTick()
      revision.value += 1
    },
    color: props.color,
    size: props.size,
    disabled: props.disabled || (fieldState.value?.disabled ?? false),
    required: fieldState.value?.required ?? false,
    revision: revision.value,
  })),
)
</script>

<template>
  <div
    role="radiogroup"
    :aria-labelledby="fieldState?.labelId"
    :aria-describedby="fieldState?.describedBy"
    :aria-invalid="fieldState?.invalid || undefined"
    :aria-required="fieldState?.required || undefined"
    :data-orientation="orientation"
    :class="cn(radioGroupVariants({ orientation }), props.class)"
  >
    <slot />
  </div>
</template>
