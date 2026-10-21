import { computed, nextTick, onBeforeUnmount, ref, useId, watch, type Ref } from 'vue'
import type { OptionAccessor, SelectSharedProps } from './types'

const TYPEAHEAD_RESET_MS = 500

/**
 * Removes accents and case so that `Ñandú` matches `nandu`.
 * @param {string} text Text to normalize.
 * @returns {string} Comparable text.
 */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/**
 * Reads a value from an option with a property name or a function, falling back for plain
 * values such as strings or numbers.
 * @template O, R
 * @param {O} option Option to read.
 * @param {OptionAccessor<O, R> | undefined} accessor Property name or function.
 * @param {string} property Default property for objects.
 * @param {(option: O) => R} plain Fallback for plain values.
 * @returns {R} Value read.
 */
function read<O, R>(
  option: O,
  accessor: OptionAccessor<O, R> | undefined,
  property: string,
  plain: (option: O) => R,
): R {
  if (typeof accessor === 'function') return accessor(option)
  if (option !== null && typeof option === 'object') {
    return (option as Record<string, unknown>)[accessor ?? property] as R
  }
  return plain(option)
}

/**
 * Options of {@link useSelect}.
 * @property {Readonly<SelectSharedProps<O>>} props Component props.
 * @property {Ref<boolean>} open Whether the list is open.
 * @property {(value: unknown) => boolean} isSelectedValue Tells whether a value is in the model.
 * @property {() => unknown} firstSelectedValue Value to highlight when the list opens.
 * @property {(query: string) => void} onSearch Emits the search event.
 */
export interface UseSelectOptions<O> {
  props: Readonly<SelectSharedProps<O>>
  open: Ref<boolean>
  isSelectedValue: (value: unknown) => boolean
  firstSelectedValue: () => unknown
  onSearch: (query: string) => void
}

/**
 * State and helpers shared by Select and MultiSelect: option accessors, filtering, remote
 * search, the active option moved by the keyboard, typeahead and labels of selected values that
 * are no longer among the options.
 * @template O
 * @param {UseSelectOptions<O>} options Props, open state and selection checks.
 * @returns {SelectState<O>} Select state and helpers.
 */
export function useSelect<O>({
  props,
  open,
  isSelectedValue,
  firstSelectedValue,
  onSearch,
}: UseSelectOptions<O>) {
  const listboxId = useId()
  const query = ref('')
  const activeIndex = ref(-1)
  const known = new Map<unknown, O>()
  let searchTimer: ReturnType<typeof setTimeout> | undefined
  let typed = ''
  let typedTimer: ReturnType<typeof setTimeout> | undefined

  /**
   * Text of an option.
   * @param {O} option Option.
   * @returns {string} Label.
   */
  const labelOf = (option: O): string =>
    String(read(option, props.optionLabel, 'label', (plain) => String(plain)) ?? '')

  /**
   * Value of an option as stored in the model.
   * @param {O} option Option.
   * @returns {unknown} Value, or the option itself with `returnObject`.
   */
  const valueOf = (option: O): unknown =>
    props.returnObject ? option : read(option, props.optionValue, 'value', (plain) => plain)

  /**
   * Identity of an option, used to match it with the model.
   * @param {O} option Option.
   * @returns {unknown} Its value, even with `returnObject`.
   */
  const keyOf = (option: O): unknown => read(option, props.optionValue, 'value', (plain) => plain)

  /**
   * Whether an option cannot be chosen.
   * @param {O} option Option.
   * @returns {boolean} True when disabled.
   */
  const isDisabled = (option: O): boolean =>
    Boolean(read(option, props.optionDisabled, 'disabled', () => false))

  /**
   * Turns a model value into the identity used to look options up.
   * @param {unknown} value Model value.
   * @returns {unknown} Option identity.
   */
  const keyOfValue = (value: unknown): unknown =>
    props.returnObject && value !== null && value !== undefined ? keyOf(value as O) : value

  /**
   * Tells whether two model values point to the same option.
   * @param {unknown} first One value.
   * @param {unknown} second The other value.
   * @returns {boolean} True when both identify the same option.
   */
  const sameValue = (first: unknown, second: unknown): boolean =>
    Object.is(keyOfValue(first), keyOfValue(second))

  /**
   * Whether an option is in the model.
   * @param {O} option Option.
   * @returns {boolean} True when selected.
   */
  const isSelected = (option: O): boolean => isSelectedValue(valueOf(option))

  /**
   * Finds the option of a model value, also among options seen in previous searches.
   * @param {unknown} value Model value.
   * @returns {O | undefined} Option, if known.
   */
  const optionOf = (value: unknown): O | undefined => {
    const key = keyOfValue(value)
    return known.get(key) ?? (props.returnObject ? (value as O) : undefined)
  }

  /**
   * Text shown for a model value.
   * @param {unknown} value Model value.
   * @returns {string} Label, or the value itself when its option is unknown.
   */
  const labelOfValue = (value: unknown): string => {
    const option = optionOf(value)
    return option === undefined ? String(value ?? '') : labelOf(option)
  }

  const filtered = computed<O[]>(() => {
    const list = props.options ?? []
    if (!props.searchable || props.remote || !query.value) return list
    const needle = normalizeText(query.value)
    return list.filter((option) =>
      props.filter
        ? props.filter(option, query.value)
        : normalizeText(labelOf(option)).includes(needle),
    )
  })

  const activeOption = computed(() => filtered.value[activeIndex.value])

  /**
   * Id of an option element.
   * @param {number} index Option index in the filtered list.
   * @returns {string} Element id.
   */
  const optionId = (index: number): string => `${listboxId}-option-${index}`

  /**
   * Scrolls the list so the active option is visible.
   * @returns {Promise<void>} Resolves after scrolling.
   */
  async function revealActive(): Promise<void> {
    await nextTick()
    const element = document.getElementById(optionId(activeIndex.value))
    element?.scrollIntoView?.({ block: 'nearest' })
  }

  /**
   * Makes an option active and scrolls it into view.
   * @param {number} index Option index, or -1 for none.
   * @returns {void}
   */
  function setActive(index: number): void {
    activeIndex.value = index
    if (index >= 0) void revealActive()
  }

  /**
   * Indexes of the options that can be chosen.
   * @returns {number[]} Enabled indexes.
   */
  const enabledIndexes = (): number[] =>
    filtered.value.flatMap((option, index) => (isDisabled(option) ? [] : [index]))

  /**
   * Moves the active option to the next or previous enabled one, without wrapping.
   * @param {1 | -1} direction Direction to move.
   * @returns {void}
   */
  function move(direction: 1 | -1): void {
    const enabled = enabledIndexes()
    if (!enabled.length) return
    const next =
      direction === 1
        ? enabled.find((index) => index > activeIndex.value)
        : [...enabled].reverse().find((index) => index < activeIndex.value)
    setActive(next ?? (activeIndex.value < 0 ? (enabled[0] ?? -1) : activeIndex.value))
  }

  /**
   * Makes the first or last enabled option active.
   * @param {'first' | 'last'} edge Which end of the list.
   * @returns {void}
   */
  function moveTo(edge: 'first' | 'last'): void {
    const enabled = enabledIndexes()
    setActive((edge === 'first' ? enabled[0] : enabled.at(-1)) ?? -1)
  }

  /**
   * Makes active the next enabled option whose label starts with the letters typed so far.
   * @param {string} key Printable key just typed.
   * @returns {void}
   */
  function typeahead(key: string): void {
    typed += normalizeText(key)
    clearTimeout(typedTimer)
    typedTimer = setTimeout(() => {
      typed = ''
    }, TYPEAHEAD_RESET_MS)
    const enabled = enabledIndexes()
    const ordered = [
      ...enabled.filter((index) => index > activeIndex.value),
      ...enabled.filter((index) => index <= activeIndex.value),
    ]
    const match = ordered.find((index) => {
      const option = filtered.value[index]
      return option !== undefined && normalizeText(labelOf(option)).startsWith(typed)
    })
    if (match !== undefined) setActive(match)
  }

  watch(
    () => props.options ?? [],
    (list) => {
      for (const option of list) known.set(keyOf(option), option)
    },
    { immediate: true, deep: false },
  )

  watch(query, (value) => {
    if (!props.searchable) return
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => onSearch(value), props.searchDelay ?? 300)
    activeIndex.value = -1
  })

  watch(filtered, () => {
    if (activeIndex.value >= filtered.value.length) activeIndex.value = -1
  })

  watch(open, (value) => {
    if (value) {
      const selectedIndex = filtered.value.findIndex(
        (option) => !isDisabled(option) && isSelectedValue(valueOf(option)),
      )
      const hasSelection = firstSelectedValue() !== undefined
      if (hasSelection && selectedIndex >= 0) setActive(selectedIndex)
      else moveTo('first')
      if (props.searchable && props.remote) onSearch(query.value)
    } else {
      activeIndex.value = -1
      query.value = ''
    }
  })

  onBeforeUnmount(() => {
    clearTimeout(searchTimer)
    clearTimeout(typedTimer)
  })

  return {
    listboxId,
    query,
    activeIndex,
    activeOption,
    filtered,
    labelOf,
    valueOf,
    keyOfValue,
    sameValue,
    isDisabled,
    isSelected,
    optionOf,
    labelOfValue,
    optionId,
    setActive,
    move,
    moveTo,
    typeahead,
  }
}

export type SelectState<O> = ReturnType<typeof useSelect<O>>
