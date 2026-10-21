import type { HTMLAttributes } from 'vue'

export type SelectSize = 'sm' | 'md' | 'lg'

/** Property name of the option, or a function that reads the value from it. */
export type OptionAccessor<O, R> = string | ((option: O) => R)

/**
 * Props shared by Select and MultiSelect. Native attributes such as `aria-label` are passed to
 * the field element.
 * @property {O[]} [options] Options to choose from: objects or plain values such as strings and numbers.
 * @property {OptionAccessor<O, string>} [optionLabel] Text of each option; `label` for objects, the value itself for plain values.
 * @property {OptionAccessor<O, unknown>} [optionValue] Value stored in the model; `value` for objects, the option itself for plain values.
 * @property {OptionAccessor<O, boolean>} [optionDisabled] Whether an option cannot be chosen; `disabled` for objects.
 * @property {boolean} [returnObject] Stores the whole option in the model instead of its value.
 * @property {boolean} [searchable] Adds a text input that filters the options.
 * @property {boolean} [remote] Leaves filtering to the parent, which loads `options` on the `search` event.
 * @property {number} [searchDelay] Milliseconds without typing before `search` is emitted; `300` by default.
 * @property {(option: O, query: string) => boolean} [filter] Local filter; by default the label contains the query, ignoring case and accents.
 * @property {boolean} [loading] Shows a spinner in the list, for remote searches.
 * @property {boolean} [clearable] Shows a button that clears the selection.
 * @property {string} [placeholder] Text shown while nothing is selected.
 * @property {SelectSize} [size] Height, padding and text size; `md` by default.
 * @property {boolean} [disabled] Disables the field.
 * @property {string} [name] Form name; hidden inputs submit the selected values.
 * @property {string} [emptyLabel] Text shown when no option matches; `No results` by default.
 * @property {string} [loadingLabel] Text read while loading; `Loading` by default.
 * @property {string} [clearLabel] Text read by screen readers for the clear button; `Clear` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the field; they win over conflicting default classes.
 */
export interface SelectSharedProps<O> extends /* @vue-ignore */ HTMLAttributes {
  options?: O[]
  optionLabel?: OptionAccessor<O, string>
  optionValue?: OptionAccessor<O, unknown>
  optionDisabled?: OptionAccessor<O, boolean>
  returnObject?: boolean
  searchable?: boolean
  remote?: boolean
  searchDelay?: number
  filter?: (option: O, query: string) => boolean
  loading?: boolean
  clearable?: boolean
  placeholder?: string
  size?: SelectSize
  disabled?: boolean
  name?: string
  emptyLabel?: string
  loadingLabel?: string
  clearLabel?: string
  class?: HTMLAttributes['class']
}

/**
 * Props of the MultiSelect component, besides the shared ones.
 * @property {string} [removeLabel] Text read by screen readers before the label of each chip's remove button; `Remove` by default.
 */
export interface MultiSelectProps<O> extends SelectSharedProps<O> {
  removeLabel?: string
}

/**
 * Events of Select and MultiSelect.
 * @property {[query: string]} search Emitted when the searchable field is opened and after the user stops typing, with the current text.
 */
export interface SelectEmits {
  search: [query: string]
}

/**
 * Slots of the Select component.
 * @property {(scope: { option: O, selected: boolean, active: boolean }) => unknown} [option] Content of each option in the list.
 * @property {(scope: { option: O | undefined, label: string }) => unknown} [value] How the selected option is shown in the field.
 * @property {() => unknown} [empty] Content shown when no option matches.
 * @property {() => unknown} [prefix] Custom content before the value, such as an icon or a button.
 * @property {() => unknown} [suffix] Custom content after the value, such as an icon or a button.
 */
export interface SelectSlots<O> {
  option?: (scope: { option: O; selected: boolean; active: boolean }) => unknown
  value?: (scope: { option: O | undefined; label: string }) => unknown
  empty?: () => unknown
  prefix?: () => unknown
  suffix?: () => unknown
}

/**
 * Slots of the MultiSelect component.
 * @property {(scope: { option: O, selected: boolean, active: boolean }) => unknown} [option] Content of each option in the list.
 * @property {(scope: { option: O | undefined, label: string, remove: () => void }) => unknown} [chip] Content of each selected chip.
 * @property {() => unknown} [empty] Content shown when no option matches.
 * @property {() => unknown} [prefix] Custom content before the chips, such as an icon or a button.
 * @property {() => unknown} [suffix] Custom content after the chips, such as an icon or a button.
 */
export interface MultiSelectSlots<O> {
  option?: (scope: { option: O; selected: boolean; active: boolean }) => unknown
  chip?: (scope: { option: O | undefined; label: string; remove: () => void }) => unknown
  empty?: () => unknown
  prefix?: () => unknown
  suffix?: () => unknown
}
