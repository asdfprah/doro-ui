import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'

export type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis'

/**
 * Builds a list of consecutive numbers.
 * @param {number} start First number.
 * @param {number} end Last number, included.
 * @returns {number[]} Numbers from start to end, or an empty list when end is smaller.
 */
function range(start: number, end: number): number[] {
  return end < start ? [] : Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

/**
 * Lists the page numbers and ellipses to show. The list keeps the same length while moving
 * between pages, so the controls do not shift, and always includes the first and last pages.
 * @param {number} page Current page, from 1.
 * @param {number} pageCount Number of pages.
 * @param {number} [siblings] Pages shown on each side of the current one; `1` by default.
 * @param {number} [boundaries] Pages always shown at each end; `1` by default.
 * @returns {PaginationItem[]} Page numbers and ellipsis markers in display order.
 */
export function paginationRange(
  page: number,
  pageCount: number,
  siblings = 1,
  boundaries = 1,
): PaginationItem[] {
  const count = Math.max(0, Math.floor(pageCount))
  if (count === 0) return []
  const current = Math.min(Math.max(1, Math.floor(page)), count)
  const startPages = range(1, Math.min(boundaries, count))
  const endPages = range(Math.max(count - boundaries + 1, boundaries + 1), count)
  const siblingsStart = Math.max(
    Math.min(current - siblings, count - boundaries - siblings * 2 - 1),
    boundaries + 2,
  )
  const siblingsEnd = Math.min(
    Math.max(current + siblings, boundaries + siblings * 2 + 2),
    (endPages[0] ?? count + 1) - 2,
  )

  const startGap: PaginationItem[] =
    siblingsStart > boundaries + 2
      ? ['start-ellipsis']
      : boundaries + 1 < count - boundaries
        ? [boundaries + 1]
        : []
  const endGap: PaginationItem[] =
    siblingsEnd < count - boundaries - 1
      ? ['end-ellipsis']
      : count - boundaries > boundaries
        ? [count - boundaries]
        : []

  return [...startPages, ...startGap, ...range(siblingsStart, siblingsEnd), ...endGap, ...endPages]
}

/**
 * Options of {@link usePagination}.
 * @property {MaybeRefOrGetter<number>} page Current page, from 1.
 * @property {MaybeRefOrGetter<number | undefined>} [pageCount] Number of pages; takes precedence over `total` and `pageSize`.
 * @property {MaybeRefOrGetter<number | undefined>} [total] Number of items.
 * @property {MaybeRefOrGetter<number | undefined>} [pageSize] Items per page; `10` by default.
 * @property {MaybeRefOrGetter<number | undefined>} [siblings] Pages on each side of the current one; `1` by default.
 * @property {MaybeRefOrGetter<number | undefined>} [boundaries] Pages always shown at each end; `1` by default.
 */
export interface UsePaginationOptions {
  page: MaybeRefOrGetter<number>
  pageCount?: MaybeRefOrGetter<number | undefined>
  total?: MaybeRefOrGetter<number | undefined>
  pageSize?: MaybeRefOrGetter<number | undefined>
  siblings?: MaybeRefOrGetter<number | undefined>
  boundaries?: MaybeRefOrGetter<number | undefined>
}

/**
 * Reactive pagination state.
 * @property {ComputedRef<number>} pageCount Number of pages.
 * @property {ComputedRef<number>} current Current page, kept between 1 and the page count.
 * @property {ComputedRef<PaginationItem[]>} items Page numbers and ellipses to show.
 * @property {ComputedRef<boolean>} hasPrevious Whether there is a page before the current one.
 * @property {ComputedRef<boolean>} hasNext Whether there is a page after the current one.
 */
export interface UsePaginationReturn {
  pageCount: ComputedRef<number>
  current: ComputedRef<number>
  items: ComputedRef<PaginationItem[]>
  hasPrevious: ComputedRef<boolean>
  hasNext: ComputedRef<boolean>
}

/**
 * Computes the pages to show from the current page and either the page count or the number of
 * items and page size, for building custom pagination controls.
 * @param {UsePaginationOptions} options Current page, size and range settings.
 * @returns {UsePaginationReturn} Reactive pagination state.
 */
export function usePagination(options: UsePaginationOptions): UsePaginationReturn {
  const pageCount = computed(() => {
    const explicit = toValue(options.pageCount)
    if (explicit !== undefined) return Math.max(0, Math.floor(explicit))
    const size = toValue(options.pageSize) ?? 10
    return size > 0 ? Math.ceil(Math.max(0, toValue(options.total) ?? 0) / size) : 0
  })
  const current = computed(() =>
    Math.min(Math.max(1, Math.floor(toValue(options.page))), Math.max(1, pageCount.value)),
  )
  const items = computed(() =>
    paginationRange(
      current.value,
      pageCount.value,
      toValue(options.siblings) ?? 1,
      toValue(options.boundaries) ?? 1,
    ),
  )
  return {
    pageCount,
    current,
    items,
    hasPrevious: computed(() => current.value > 1),
    hasNext: computed(() => current.value < pageCount.value),
  }
}
