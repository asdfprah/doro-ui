import { describe, expect, it } from 'vitest'
import { computePosition, type PositionInput } from './useFloating'

/**
 * Builds a rectangle from its position and size.
 * @param {number} left Left edge.
 * @param {number} top Top edge.
 * @param {number} width Width.
 * @param {number} height Height.
 * @returns {PositionInput['reference']} Rectangle.
 */
function rect(left: number, top: number, width: number, height: number) {
  return { left, top, width, height, right: left + width, bottom: top + height }
}

/**
 * Computes a position with a 1000×800 viewport, 4px offset and 8px padding by default.
 * @param {Partial<PositionInput>} input Values to override.
 * @returns {import('./useFloating').PositionResult} Position.
 */
function place(input: Partial<PositionInput>) {
  return computePosition({
    reference: rect(100, 100, 80, 40),
    floating: { width: 200, height: 150 },
    viewport: { width: 1000, height: 800 },
    placement: 'bottom-start',
    offset: 4,
    padding: 8,
    rtl: false,
    ...input,
  })
}

describe('computePosition', () => {
  it('places the element below the reference, aligned to its start', () => {
    expect(place({})).toEqual({ x: 100, y: 144, side: 'bottom', align: 'start', maxHeight: 648 })
  })

  it('aligns to the end or the center', () => {
    expect(place({ placement: 'bottom-end' }).x).toBe(8)
    expect(place({ reference: rect(400, 100, 80, 40), placement: 'bottom-end' }).x).toBe(280)
    expect(place({ reference: rect(400, 100, 80, 40), placement: 'bottom' }).x).toBe(340)
  })

  it('places the element above or beside the reference', () => {
    const reference = rect(400, 400, 80, 40)
    expect(place({ reference, placement: 'top-start' })).toMatchObject({ y: 246, side: 'top' })
    expect(place({ reference, placement: 'end-start' })).toMatchObject({
      x: 484,
      y: 400,
      side: 'right',
    })
    expect(place({ reference, placement: 'start' })).toMatchObject({ x: 196, side: 'left' })
  })

  it('flips to the opposite side when the preferred one does not fit', () => {
    const nearBottom = rect(100, 700, 80, 40)
    expect(place({ reference: nearBottom })).toMatchObject({ side: 'top', y: 546 })
    const nearRight = rect(900, 300, 80, 40)
    expect(place({ reference: nearRight, placement: 'end' })).toMatchObject({ side: 'left' })
  })

  it('stays on the preferred side when the opposite one has even less room', () => {
    const tall = { width: 200, height: 900 }
    expect(place({ floating: tall })).toMatchObject({ side: 'bottom', y: 144, maxHeight: 648 })
  })

  it('shifts the element to stay inside the viewport', () => {
    expect(place({ reference: rect(950, 100, 40, 40) }).x).toBe(792)
    expect(place({ reference: rect(0, 100, 40, 40), placement: 'bottom-end' }).x).toBe(8)
  })

  it('swaps start and end in right-to-left documents', () => {
    const reference = rect(400, 400, 80, 40)
    expect(place({ reference, rtl: true }).x).toBe(280)
    expect(place({ reference, rtl: true, placement: 'start' })).toMatchObject({ side: 'right' })
  })

  it('limits the height to the space left above when it opens upwards', () => {
    const result = place({
      reference: rect(100, 200, 80, 40),
      floating: { width: 200, height: 900 },
      placement: 'top',
    })
    expect(result).toMatchObject({ side: 'bottom' })
    const above = place({
      reference: rect(100, 600, 80, 40),
      floating: { width: 200, height: 900 },
      placement: 'top',
    })
    expect(above).toMatchObject({ side: 'top', y: 8, maxHeight: 588 })
  })
})
