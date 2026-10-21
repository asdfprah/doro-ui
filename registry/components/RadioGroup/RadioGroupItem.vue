<script setup lang="ts">
/**
 * One option of a radio group, built on a native radio input. It takes its name, selection,
 * color, size and disabled state from the group and can only be used inside one.
 */
import { computed, inject, useAttrs, useTemplateRef, watch } from 'vue'
import { cn } from '@doro/lib/cn'
import { radioGroupKey } from './radio-context'
import { radioVariants } from './radio-group.variants'
import type { RadioGroupItemProps, RadioGroupItemSlots } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<RadioGroupItemProps>(), {
  color: undefined,
  size: undefined,
  class: undefined,
})

defineSlots<RadioGroupItemSlots>()

const group = inject(radioGroupKey, null)
if (!group) {
  throw new Error('RadioGroup.Item must be used inside a RadioGroup.')
}

const attrs = useAttrs()
const input = useTemplateRef<HTMLInputElement>('input')

const checked = computed(() => group.value.isSelected(props.value))
const isDisabled = computed(() => props.disabled || group.value.disabled)

const nativeValue = computed(() =>
  typeof props.value === 'string' || typeof props.value === 'number' ? props.value : undefined,
)

const styles = computed(() =>
  radioVariants({
    color: props.color ?? group.value.color ?? 'primary',
    size: props.size ?? group.value.size ?? 'md',
  }),
)

/**
 * Asks the group to select this radio's value.
 * @returns {Promise<void>} Resolves once the group handled the selection.
 */
async function onChange(): Promise<void> {
  await group?.value.select(props.value)
}

watch(
  () => group.value.revision,
  () => {
    if (input.value) input.value.checked = checked.value
  },
)
</script>

<template>
  <label
    :data-state="checked ? 'checked' : 'unchecked'"
    :data-disabled="isDisabled || undefined"
    :class="cn(styles.root(), props.class)"
  >
    <span :class="styles.control()">
      <input
        ref="input"
        type="radio"
        :name="group.name"
        :required="group.required || undefined"
        v-bind="attrs"
        :value="nativeValue"
        :checked="checked"
        :disabled="isDisabled"
        :class="styles.input()"
        @change="onChange"
      />
      <span :class="styles.dot()" aria-hidden="true" />
    </span>
    <span v-if="$slots.default" :class="styles.text()"><slot /></span>
  </label>
</template>
