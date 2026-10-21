<script setup lang="ts" generic="O">
/**
 * List of options shown inside the Select and MultiSelect popover. The focus stays in the field:
 * the active option is announced through `aria-activedescendant`, and options are chosen with the
 * pointer without moving the focus.
 */
import Spinner from '@doro/components/Spinner/Spinner.vue'
import { selectVariants } from './select.variants'
import type { SelectState } from './use-select'

const props = defineProps<{
  state: SelectState<O>
  loading: boolean
  emptyLabel: string
  loadingLabel: string
}>()

const emit = defineEmits<{
  select: [option: O]
}>()

defineSlots<{
  option?: (scope: { option: O; selected: boolean; active: boolean }) => unknown
  empty?: () => unknown
}>()

const styles = selectVariants()

/**
 * Chooses an option unless it is disabled.
 * @param {O} option Option clicked.
 * @returns {void}
 */
function choose(option: O): void {
  if (!props.state.isDisabled(option)) emit('select', option)
}
</script>

<template>
  <div
    v-for="(option, index) in state.filtered.value"
    :id="state.optionId(index)"
    :key="String(index)"
    role="option"
    :aria-selected="state.isSelected(option)"
    :aria-disabled="state.isDisabled(option) || undefined"
    :data-active="index === state.activeIndex.value || undefined"
    :class="styles.option()"
    @mousedown.prevent
    @click="choose(option)"
    @pointermove="state.isDisabled(option) || state.setActive(index)"
  >
    <slot
      name="option"
      :option="option"
      :selected="state.isSelected(option)"
      :active="index === state.activeIndex.value"
    >
      <span class="truncate">{{ state.labelOf(option) }}</span>
    </slot>
    <svg
      v-if="state.isSelected(option)"
      :class="styles.check()"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </div>
  <div v-if="loading" role="presentation" :class="styles.status()">
    <Spinner size="sm" :label="loadingLabel" />
    <span aria-hidden="true">{{ loadingLabel }}…</span>
  </div>
  <div v-else-if="!state.filtered.value.length" role="presentation" :class="styles.status()">
    <slot name="empty">{{ emptyLabel }}</slot>
  </div>
</template>
