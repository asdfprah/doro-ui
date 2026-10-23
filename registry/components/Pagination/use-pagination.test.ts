import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { paginationRange, usePagination } from './use-pagination'

describe('paginationRange', () => {
  it('shows every page when they fit', () => {
    expect(paginationRange(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(paginationRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('keeps the same length and the first and last pages while moving', () => {
    const lengths = new Set<number>()
    for (let page = 1; page <= 20; page += 1) {
      const items = paginationRange(page, 20)
      lengths.add(items.length)
      expect(items[0]).toBe(1)
      expect(items.at(-1)).toBe(20)
      expect(items).toContain(page)
    }
    expect([...lengths]).toEqual([7])
  })

  it('places ellipses where pages are hidden', () => {
    expect(paginationRange(1, 20)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 20])
    expect(paginationRange(7, 20)).toEqual([1, 'start-ellipsis', 6, 7, 8, 'end-ellipsis', 20])
    expect(paginationRange(20, 20)).toEqual([1, 'start-ellipsis', 16, 17, 18, 19, 20])
  })

  it('shows a page instead of an ellipsis that would hide only one page', () => {
    expect(paginationRange(4, 8)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 8])
    expect(paginationRange(5, 8)).toEqual([1, 'start-ellipsis', 4, 5, 6, 7, 8])
  })

  it('supports more siblings and boundaries', () => {
    expect(paginationRange(10, 20, 2, 2)).toEqual([
      1,
      2,
      'start-ellipsis',
      8,
      9,
      10,
      11,
      12,
      'end-ellipsis',
      19,
      20,
    ])
  })

  it('handles empty and out-of-range values', () => {
    expect(paginationRange(1, 0)).toEqual([])
    expect(paginationRange(1, 1)).toEqual([1])
    expect(paginationRange(99, 3)).toEqual([1, 2, 3])
    expect(paginationRange(-4, 3)).toEqual([1, 2, 3])
  })
})

describe('usePagination', () => {
  it('derives the page count from the items and page size, or uses it directly', () => {
    const page = ref(2)
    const byItems = usePagination({ page, total: 95, pageSize: 10 })
    expect(byItems.pageCount.value).toBe(10)
    expect(byItems.hasPrevious.value).toBe(true)
    expect(byItems.hasNext.value).toBe(true)
    const direct = usePagination({ page, pageCount: 2, total: 1000 })
    expect(direct.pageCount.value).toBe(2)
    expect(direct.hasNext.value).toBe(false)
  })

  it('keeps the current page within the page count', () => {
    const page = ref(50)
    const pagination = usePagination({ page, total: 30 })
    expect(pagination.current.value).toBe(3)
    page.value = 0
    expect(pagination.current.value).toBe(1)
    expect(usePagination({ page: 1, total: 0 }).items.value).toEqual([])
  })
})
