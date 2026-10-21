<script setup lang="ts" generic="O, T = unknown">
/**
 * Multiple-value select following the WAI-ARIA combobox pattern. Selected options are shown as
 * chips in the field; choosing an option toggles it and keeps the list open, and Backspace removes
 * the last chip. It shares the keyboard, search, remote loading and form field support of Select.
 * The model holds the option values, or the whole options with `returnObject`.
 */
import { computed, ref, useAttrs, useTemplateRef } from 'vue'
import Chip from '@doro/components/Chip/Chip.vue'
import Popover from '@doro/components/Popover/Popover.vue'
import { useFormField } from '@doro/composables/useFormField'
import { cn } from '@doro/lib/cn'
import SelectListbox from './SelectListbox.vue'
import { selectVariants } from './select.variants'
import { useSelect, type SelectState } from './use-select'
import type { MultiSelectProps, MultiSelectSlots, SelectEmits } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<MultiSelectProps<O>>(), {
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
  removeLabel: 'Remove',
  class: undefined,
})

const model = defineModel<T[]>({ default: () => [] })

const emit = defineEmits<SelectEmits>()

defineSlots<MultiSelectSlots<O>>()

const attrs = useAttrs()
const field = useFormField()
if (!props.searchable) field?.markAsGroup()

const open = ref(false)
const control = useTemplateRef<HTMLElement>('control')

const state: SelectState<O> = useSelect<O>({
  props,
  open,
  /**
   * Tells whether a value is selected.
   * @param {unknown} value Value to check.
   * @returns {boolean} True when it is in the model.
   */
  isSelectedValue: (value: unknown): boolean =>
    model.value.some((selected) => state.sameValue(selected, value)),
  /**
   * First selected value, to highlight when the list opens.
   * @returns {unknown} First model value, or undefined when empty.
   */
  firstSelectedValue: () => model.value[0],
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
const hasValue = computed(() => model.value.length > 0)
const hiddenValues = computed(() =>
  model.value.map((value) => String(state.keyOfValue(value) ?? '')),
)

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
 * Adds or removes an option from the model, keeping the list open.
 * @param {O} option Chosen option.
 * @returns {void}
 */
function toggle(option: O): void {
  const value = state.valueOf(option)
  model.value = state.isSelected(option)
    ? model.value.filter((selected) => !state.sameValue(selected, value))
    : [...model.value, value as T]
  state.query.value = ''
}

/**
 * Removes a value from the model and keeps the focus in the field.
 * @param {T} value Value to remove.
 * @returns {void}
 */
function remove(value: T): void {
  model.value = model.value.filter((selected) => !state.sameValue(selected, value))
  control.value?.focus()
}

/**
 * Clears every selected value and keeps the focus in the field.
 * @returns {void}
 */
function clear(): void {
  model.value = []
  control.value?.focus()
}

/**
 * Opens or closes the list when the field is clicked, ignoring buttons and links placed in the
 * prefix, the suffix and the chips.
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
 * Handles the combobox keyboard: arrows, Home, End, Enter, Space, Backspace, Tab and typeahead.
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
    if (open.value && active !== undefined) toggle(active)
    else open.value = !open.value
  } else if (key === 'Backspace' && !state.query.value && hasValue.value) {
    const last = model.value.at(-1)
    if (last !== undefined) remove(last)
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
    aria-multiselectable="true"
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
        <div :class="styles.chips()">
          <template v-for="value in model" :key="String(state.keyOfValue(value))">
            <slot
              name="chip"
              :option="state.optionOf(value)"
              :label="state.labelOfValue(value)"
              :remove="() => remove(value)"
            >
              <Chip size="sm">
                {{ state.labelOfValue(value) }}
                <button
                  v-if="!isDisabled"
                  type="button"
                  tabindex="-1"
                  :aria-label="`${removeLabel} ${state.labelOfValue(value)}`"
                  :class="styles.chipRemove()"
                  @click.stop="remove(value)"
                >
                  <svg class="size-3" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="m4 4 8 8M12 4l-8 8"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                  </svg>
                </button>
              </Chip>
            </slot>
          </template>
          <input
            v-if="searchable"
            ref="control"
            type="text"
            autocomplete="off"
            aria-autocomplete="list"
            v-bind="controlAttrs"
            :value="state.query.value"
            :placeholder="hasValue ? undefined : placeholder"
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
            <span v-if="!hasValue" :class="styles.placeholder()">{{ placeholder }}</span>
          </div>
        </div>
        <button
          v-if="clearable && hasValue && !isDisabled"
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
        <template v-if="name">
          <input
            v-for="value in hiddenValues"
            :key="value"
            type="hidden"
            :name="name"
            :value="value"
          />
        </template>
      </div>
    </template>
    <SelectListbox
      :state="state"
      :loading="loading"
      :empty-label="emptyLabel"
      :loading-label="loadingLabel"
      @select="toggle"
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
