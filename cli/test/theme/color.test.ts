import { describe, expect, it } from 'vitest'
import {
  contrastRatio,
  deltaE,
  hexToOklch,
  linearRgbToOklch,
  oklchToLinearRgb,
} from '../../src/theme/color.ts'

describe('hexToOklch', () => {
  it('converts the reference colors', () => {
    const white = hexToOklch('#fff')
    expect(white.l).toBeCloseTo(1, 4)
    expect(white.c).toBeCloseTo(0, 4)
    const red = hexToOklch('#ff0000')
    expect(red.l).toBeCloseTo(0.628, 3)
    expect(red.c).toBeCloseTo(0.2577, 3)
    expect(red.h).toBeCloseTo(29.23, 1)
  })

  it('reads the alpha channel', () => {
    expect(hexToOklch('#00000080').alpha).toBeCloseTo(0.502, 3)
    expect(hexToOklch('#000').alpha).toBe(1)
  })

  it('rejects invalid notations', () => {
    expect(() => hexToOklch('#12')).toThrow('Invalid hex color')
  })
})

describe('OKLCH and linear sRGB', () => {
  it('round-trip within the sRGB gamut', () => {
    const color = linearRgbToOklch([0.2, 0.5, 0.8])
    const [r, g, b] = oklchToLinearRgb(color)
    expect(r).toBeCloseTo(0.2, 5)
    expect(g).toBeCloseTo(0.5, 5)
    expect(b).toBeCloseTo(0.8, 5)
  })

  it('clips colors outside the gamut', () => {
    const channels = oklchToLinearRgb({ l: 0.9, c: 0.4, h: 140, alpha: 1 })
    expect(channels.every((channel) => channel >= 0 && channel <= 1)).toBe(true)
  })
})

describe('contrastRatio', () => {
  it('matches the WCAG reference values', () => {
    expect(contrastRatio(hexToOklch('#fff'), hexToOklch('#000'))).toBeCloseTo(21, 3)
    expect(contrastRatio(hexToOklch('#777'), hexToOklch('#fff'))).toBeCloseTo(4.48, 2)
    expect(contrastRatio(hexToOklch('#fff'), hexToOklch('#fff'))).toBe(1)
  })
})

describe('deltaE', () => {
  it('is zero for equal colors and grows with the difference', () => {
    const blue = hexToOklch('#0085ff')
    expect(deltaE(blue, blue)).toBe(0)
    expect(deltaE(blue, hexToOklch('#0080ff'))).toBeLessThan(0.02)
    expect(deltaE(blue, hexToOklch('#ff8500'))).toBeGreaterThan(0.2)
  })
})
