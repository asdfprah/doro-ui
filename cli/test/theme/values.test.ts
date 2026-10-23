import { describe, expect, it } from 'vitest'
import { hexToOklch } from '../../src/theme/color.ts'
import { resolveColor } from '../../src/theme/values.ts'

const NONE = new Map<string, string>()

describe('resolveColor', () => {
  it('reads hexadecimal, named and absolute oklch colors', () => {
    expect(resolveColor('#0085ff', NONE)).toEqual(hexToOklch('#0085ff'))
    expect(resolveColor('white', NONE).l).toBe(1)
    const blue = resolveColor('oklch(62.3% 0.214 259.815)', NONE)
    expect(blue.l).toBeCloseTo(0.623, 10)
    expect(blue.c).toBe(0.214)
    expect(blue.h).toBeCloseTo(259.815, 10)
    expect(blue.alpha).toBe(1)
    expect(resolveColor('oklch(0% 0 0 / 40%)', NONE).alpha).toBeCloseTo(0.4)
  })

  it('uses the variable when it exists and the fallback otherwise', () => {
    const variables = new Map([
      ['--brand', '#ff0000'],
      ['--alias', 'var(--brand)'],
    ])
    expect(resolveColor('var(--alias, #00ff00)', variables)).toEqual(hexToOklch('#ff0000'))
    expect(resolveColor('var(--missing, var(--brand))', variables)).toEqual(hexToOklch('#ff0000'))
  })

  it('evaluates relative oklch with calc, clamp and channel keywords', () => {
    const variables = new Map([['--base', 'oklch(0.6 0.2 250)']])
    const lighter = resolveColor(
      'oklch(from var(--base) calc(l + (1 - l) * 0.5) calc(c * 0.25) h)',
      variables,
    )
    expect(lighter.l).toBeCloseTo(0.8, 10)
    expect(lighter.c).toBeCloseTo(0.05, 10)
    expect(lighter.h).toBe(250)

    const text = resolveColor(
      'oklch(from var(--base) clamp(0, (0.58 - l) * 1000, 1) 0 0)',
      variables,
    )
    expect(text.l).toBe(0)
    const onDark = resolveColor(
      'oklch(from oklch(0.3 0.1 20) clamp(0, (0.58 - l) * 1000, 1) 0 0)',
      variables,
    )
    expect(onDark.l).toBe(1)
  })

  it('supports min, max, negative numbers and hue wrapping', () => {
    const color = resolveColor('oklch(min(0.9, 0.5) max(-0.1, 0) calc(h - 30))', NONE)
    expect(color).toEqual({ l: 0.5, c: 0, h: 330, alpha: 1 })
  })

  it('reports undefined variables, cycles and unsupported syntax', () => {
    expect(() => resolveColor('var(--missing)', NONE)).toThrow('Undefined variable --missing')
    const cycle = new Map([
      ['--a', 'var(--b)'],
      ['--b', 'var(--a)'],
    ])
    expect(() => resolveColor('var(--a)', cycle)).toThrow('Circular reference: --a -> --b -> --a')
    expect(() => resolveColor('color-mix(in oklab, red, blue)', NONE)).toThrow(
      'Unsupported color "color-mix()"',
    )
    expect(() => resolveColor('oklch(0.5 0.1)', NONE)).toThrow('needs lightness, chroma and hue')
    expect(() => resolveColor('oklch(0.5 0.1 20', NONE)).toThrow('Missing ")"')
  })
})
