<script setup lang="ts" generic="O, T = unknown">
/**
 * Single-value select following the WAI-ARIA combobox pattern. The focus stays in the field
 * while the arrow keys, Home and End move the active option, Enter or Space chooses it and typing
 * jumps to matching options. With `searchable` an input filters the options locally, or emits
 * `search` for the parent to load them when `remote` is set. The model holds the option value, or
 * the whole option with `returnObject`. It takes its label, help texts, error and required and
 * disabled states from a surrounding form field.
 */
import { computed, ref, useAttrs, useTemplateRef } from 'vue'
import Popover from '@doro/components/Popover/Popover.vue'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import SelectListbox from './SelectListbox.vue'
import { selectVariants } from './select.variants'
import { useSelect, type SelectState } from './use-select'
import type { SelectEmits, SelectSharedProps, SelectSlots } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SelectSharedProps<O>>(), {
  options: () => [],
  optionLabel: undefined,
  optionValue: undefined,
  optionDisabled: undefined,
  searchDelay: 300,
  filter: undefined,
  placeholder: undefined,
  size: 'md',
  name: undefined,
  emptyLabel: 'No results',
  loadingLabel: 'Loading',
  clearLabel: 'Clear',
  class: undefined,
})

const model = defineModel<T | null>({ default: null })

const emit = defineEmits<SelectEmits>()

defineSlots<SelectSlots<O>>()

const attrs = useAttrs()
const field = useFormField()
if (!props.searchable) field?.markAsGroup()

const open = ref(false)
const control = useTemplateRef<HTMLElement>('control')

const state: SelectState<O> = useSelect<O>({
  props,
  open,
  /**
   * Tells whether a value is the selected one.
   * @param {unknown} value Value to check.
   * @returns {boolean} True when it matches the model.
   */
  isSelectedValue: (value: unknown): boolean =>
    model.value !== null && state.sameValue(value, model.value),
  /**
   * Selected value to highlight when the list opens.
   * @returns {unknown} Model value, or undefined when empty.
   */
  firstSelectedValue: () => model.value ?? undefined,
  /**
   * Forwards the search to the parent.
   * @param {string} query Search text.
   * @returns {void}
   */
  onSearch: (query) => emit('search', query),
})

const styles = computed(() => selectVariants({ size: props.size }))
const isDisabled = computed(() => props.disabled || field?.state.value.disabled || false)
const fieldState = computed(() => field?.state.value ?? null)
const selectedOption = computed(() =>
  model.value === null ? undefined : state.optionOf(model.value),
)
const selectedLabel = computed(() => (model.value === null ? '' : state.labelOfValue(model.value)))
const inputText = computed(() => (open.value ? state.query.value : selectedLabel.value))
const hiddenValue = computed(() => {
  const key = state.keyOfValue(model.value)
  return key === null || key === undefined ? '' : String(key)
})

const controlAttrs = computed(() => ({
  id: fieldState.value?.controlId,
  role: 'combobox',
  'aria-haspopup': 'listbox' as const,
  'aria-expanded': open.value,
  'aria-controls': state.listboxId,
  'aria-activedescendant':
    open.value && state.activeIndex.value >= 0
      ? state.optionId(state.activeIndex.value)
      : undefined,
  'aria-labelledby': props.searchable ? undefined : fieldState.value?.labelId,
  'aria-describedby': fieldState.value?.describedBy,
  'aria-invalid': fieldState.value?.invalid || undefined,
  'aria-required': fieldState.value?.required || undefined,
  'aria-disabled': isDisabled.value || undefined,
  ...attrs,
}))

/**
 * Stores an option in the model and closes the list.
 * @param {O} option Chosen option.
 * @returns {void}
 */
function select(option: O): void {
  model.value = state.valueOf(option) as T
  open.value = false
}

/**
 * Clears the selection and keeps the focus in the field.
 * @returns {void}
 */
function clear(): void {
  model.value = null
  control.value?.focus()
}

/**
 * Opens or closes the list when the field is clicked, ignoring buttons and links placed in the
 * prefix and suffix.
 * @param {MouseEvent} event Click event.
 * @returns {void}
 */
function onFieldClick(event: MouseEvent): void {
  if (isDisabled.value) return
  const target = event.target as Element
  const action = target.closest('button, a, [role="button"]')
  if (action && !control.value?.contains(action)) return
  open.value = props.searchable ? true : !open.value
  control.value?.focus()
}

/**
 * Updates the search text and opens the list while typing.
 * @param {Event} event Input event of the search input.
 * @returns {void}
 */
function onSearchInput(event: Event): void {
  state.query.value = (event.target as HTMLInputElement).value
  open.value = true
}

/**
 * Handles the combobox keyboard: arrows, Home, End, Enter, Space, Tab and typeahead.
 * @param {KeyboardEvent} event Keydown event on the field control.
 * @returns {void}
 */
function onKeydown(event: KeyboardEvent): void {
  if (isDisabled.value) return
  const { key } = event
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) open.value = true
    else state.move(key === 'ArrowDown' ? 1 : -1)
  } else if ((key === 'Home' || key === 'End') && open.value && !props.searchable) {
    event.preventDefault()
    state.moveTo(key === 'Home' ? 'first' : 'last')
  } else if (key === 'Enter' || (key === ' ' && !props.searchable)) {
    event.preventDefault()
    const active = state.activeOption.value
    if (open.value && active !== undefined) select(active)
    else open.value = !open.value
  } else if (key === 'Tab') {
    open.value = false
  } else if (
    !props.searchable &&
    key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    if (!open.value) open.value = true
    state.typeahead(key)
  }
}
</script>

<template>
  <Popover
    :id="state.listboxId"
    v-model:open="open"
    role="listbox"
    match-trigger-width
    :initial-focus="false"
    :class="styles.listbox()"
  >
    <template #trigger="{ props: triggerProps }">
      <div
        :ref="triggerProps.ref"
        :data-open="open || undefined"
        :data-invalid="fieldState?.invalid || undefined"
        :data-disabled="isDisabled || undefined"
        :class="cn(styles.field(), props.class)"
        @click="onFieldClick"
      >
        <span v-if="$slots.prefix" :class="styles.affix()"><slot name="prefix" /></span>
        <input
          v-if="searchable"
          ref="control"
          type="text"
          autocomplete="off"
          aria-autocomplete="list"
          v-bind="controlAttrs"
          :value="inputText"
          :placeholder="selectedLabel || placeholder"
          :disabled="isDisabled"
          :class="styles.input()"
          @input="onSearchInput"
          @keydown="onKeydown"
        />
        <div
          v-else
          ref="control"
          :tabindex="isDisabled ? -1 : 0"
          v-bind="controlAttrs"
          :class="styles.control()"
          @keydown="onKeydown"
        >
          <slot name="value" :option="selectedOption" :label="selectedLabel">
            <span v-if="model !== null" class="truncate">{{ selectedLabel }}</span>
            <span v-else :class="styles.placeholder()">{{ placeholder }}</span>
          </slot>
        </div>
        <button
          v-if="clearable && model !== null && !isDisabled"
          type="button"
          :aria-label="clearLabel"
          :class="styles.clear()"
          @click.stop="clear"
        >
          <svg class="size-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m4 4 8 8M12 4l-8 8"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            />
          </svg>
        </button>
        <svg :class="styles.chevron()" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span v-if="$slots.suffix" :class="styles.affix()"><slot name="suffix" /></span>
        <input v-if="name && model !== null" type="hidden" :name="name" :value="hiddenValue" />
      </div>
    </template>
    <SelectListbox
      :state="state"
      :loading="loading"
      :empty-label="emptyLabel"
      :loading-label="loadingLabel"
      @select="select"
    >
      <template v-if="$slots.option" #option="scope">
        <slot name="option" v-bind="scope" />
      </template>
      <template v-if="$slots.empty" #empty>
        <slot name="empty" />
      </template>
    </SelectListbox>
  </Popover>
</template>
