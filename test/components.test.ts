import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { compile } from '@tailwindcss/node'
import { describe, expect, it } from 'vitest'
import {
  contrastRatio,
  linearRgbToOklch,
  oklchToLinearRgb,
  type LinearRgb,
  type Oklch,
} from '../cli/src/theme/color.ts'
import { extractThemeVariables } from '../cli/src/theme/stylesheet.ts'
import { resolveColor } from '../cli/src/theme/values.ts'
import { buttonVariants } from '../registry/components/Button/button.variants'
import { buttonGroupVariants } from '../registry/components/ButtonGroup/button-group.variants'
import { checkboxVariants } from '../registry/components/Checkbox/checkbox.variants'
import { checkboxGroupVariants } from '../registry/components/CheckboxGroup/checkbox-group.variants'
import { chipVariants } from '../registry/components/Chip/chip.variants'
import { formFieldVariants } from '../registry/components/FormField/form-field.variants'
import { inputVariants } from '../registry/components/Input/input.variants'
import { textareaVariants } from '../registry/components/Textarea/textarea.variants'
import { modalVariants } from '../registry/components/Modal/modal.variants'
import { sideSheetVariants } from '../registry/components/SideSheet/side-sheet.variants'
import { bottomSheetVariants } from '../registry/components/BottomSheet/bottom-sheet.variants'
import { linkVariants } from '../registry/components/Link/link.variants'
import { tableVariants } from '../registry/components/Table/table.variants'
import { popoverVariants } from '../registry/components/Popover/popover.variants'
import { dropdownMenuVariants } from '../registry/components/DropdownMenu/dropdown-menu.variants'
import { selectVariants } from '../registry/components/Select/select.variants'
import { paginationVariants } from '../registry/components/Pagination/pagination.variants'
import {
  labelVariants,
  textVariants,
  titleVariants,
} from '../registry/components/Typography/typography.variants'
import {
  radioGroupVariants,
  radioVariants,
} from '../registry/components/RadioGroup/radio-group.variants'
import { spinnerVariants } from '../registry/components/Spinner/spinner.variants'
import { switchVariants } from '../registry/components/Switch/switch.variants'

const THEME_PATH = fileURLToPath(new URL('../registry/theme.css', import.meta.url))
const theme = readFileSync(THEME_PATH, 'utf8')
const palette = extractThemeVariables(
  readFileSync(createRequire(import.meta.url).resolve('tailwindcss/theme.css'), 'utf8'),
).theme
const COLORS = ['primary', 'secondary', 'accent', 'danger', 'success', 'neutral'] as const

/**
 * Collects every class the component variants can produce.
 * @returns {string[]} Unique class names.
 */
function variantClasses(): string[] {
  const outputs: string[] = []
  for (const color of COLORS) {
    for (const variant of ['solid', 'outline', 'soft', 'ghost'] as const) {
      for (const size of ['sm', 'md', 'lg', 'icon'] as const) {
        outputs.push(buttonVariants({ color, variant, size }))
      }
    }
    for (const variant of ['solid', 'outline', 'soft'] as const) {
      for (const size of ['sm', 'md', 'lg'] as const) {
        outputs.push(chipVariants({ color, variant, size }))
      }
    }
  }
  for (const orientation of ['horizontal', 'vertical'] as const) {
    outputs.push(
      buttonGroupVariants({ orientation }),
      checkboxGroupVariants({ orientation }),
      radioGroupVariants({ orientation }),
    )
  }
  for (const color of COLORS) {
    for (const size of ['sm', 'md', 'lg'] as const) {
      outputs.push(...Object.values(checkboxVariants({ color, size })).map((slot) => slot()))
      outputs.push(...Object.values(switchVariants({ color, size })).map((slot) => slot()))
      outputs.push(...Object.values(radioVariants({ color, size })).map((slot) => slot()))
    }
  }
  outputs.push(...Object.values(formFieldVariants()).map((slot) => slot()))
  for (const size of ['sm', 'md', 'lg'] as const) {
    outputs.push(...Object.values(inputVariants({ size })).map((slot) => slot()))
    outputs.push(textareaVariants({ size, autosize: true }), textareaVariants({ size }))
  }
  for (const size of ['sm', 'md', 'lg', 'xl', 'full'] as const) {
    outputs.push(...Object.values(modalVariants({ size })).map((slot) => slot()))
  }
  for (const side of ['start', 'end'] as const) {
    for (const width of ['sm', 'md', 'lg', 'xl', 'full', 'custom'] as const) {
      outputs.push(...Object.values(sideSheetVariants({ side, width })).map((slot) => slot()))
    }
  }
  outputs.push(popoverVariants())
  outputs.push(...Object.values(bottomSheetVariants()).map((slot) => slot()))
  for (const size of ['sm', 'md', 'lg'] as const) {
    for (const section of ['head', 'body', 'foot'] as const) {
      for (const sticky of [true, false]) {
        outputs.push(
          ...Object.values(tableVariants({ size, section, sticky })).map((slot) => slot()),
        )
      }
    }
  }
  for (const color of ['primary', 'secondary', 'accent', 'danger', 'success', 'neutral'] as const) {
    for (const underline of ['always', 'hover', 'none'] as const) {
      outputs.push(...Object.values(linkVariants({ color, underline })).map((slot) => slot()))
    }
  }
  for (const size of ['sm', 'md', 'lg'] as const) {
    outputs.push(...Object.values(selectVariants({ size })).map((slot) => slot()))
    outputs.push(...Object.values(paginationVariants({ size })).map((slot) => slot()))
  }
  for (const color of ['default', 'danger'] as const) {
    outputs.push(...Object.values(dropdownMenuVariants({ color })).map((slot) => slot()))
  }
  for (const size of ['sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const) {
    outputs.push(titleVariants({ size }))
  }
  for (const size of ['xs', 'sm', 'md', 'lg'] as const) {
    outputs.push(textVariants({ size, tone: 'muted' }), textVariants({ size }))
  }
  for (const size of ['sm', 'md'] as const) {
    outputs.push(...Object.values(labelVariants({ size })).map((slot) => slot()))
  }
  for (const size of ['sm', 'md', 'lg'] as const) {
    const slots = spinnerVariants({ size })
    outputs.push(slots.root(), slots.icon(), slots.track(), slots.indicator())
  }
  return [...new Set(outputs.join(' ').split(/\s+/).filter(Boolean))]
}

/**
 * Converts a linear sRGB channel to its gamma-encoded value.
 * @param {number} channel Linear channel between 0 and 1.
 * @returns {number} Encoded channel between 0 and 1.
 */
function encode(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055
}

/**
 * Converts a gamma-encoded sRGB channel to linear light.
 * @param {number} channel Encoded channel between 0 and 1.
 * @returns {number} Linear channel between 0 and 1.
 */
function decode(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}

/**
 * Paints a translucent color over an opaque one the way browsers do, mixing the gamma-encoded
 * sRGB channels.
 * @param {Oklch} top Translucent color.
 * @param {number} alpha Opacity of the top color between 0 and 1.
 * @param {Oklch} bottom Opaque color underneath.
 * @returns {Oklch} Resulting opaque color.
 */
function composite(top: Oklch, alpha: number, bottom: Oklch): Oklch {
  const upper = oklchToLinearRgb(top).map(encode)
  const lower = oklchToLinearRgb(bottom).map(encode)
  const mixed = upper.map((channel, index) =>
    decode(channel * alpha + (lower[index] ?? 0) * (1 - alpha)),
  )
  return linearRgbToOklch(mixed as LinearRgb)
}

/**
 * Reads the CSS variable a color variant assigns, preferring the dark override when asked.
 * @param {string} classes Classes produced by the variants.
 * @param {string} variable Variable name without dashes, e.g. `btn-text`.
 * @param {boolean} dark Whether to read the `dark:` override.
 * @returns {string} Assigned value, e.g. `var(--color-primary-700)`.
 */
function assigned(classes: string, variable: string, dark: boolean): string {
  const escaped = variable.replace(/[-]/g, '\\-')
  const plain = new RegExp(`(?:^|\\s)\\[--${escaped}:(var\\(--[\\w-]+\\))\\]`).exec(classes)?.[1]
  const override = new RegExp(`dark:\\[--${escaped}:(var\\(--[\\w-]+\\))\\]`).exec(classes)?.[1]
  const value = (dark && override) || plain
  if (!value) {
    throw new Error(`--${variable} is not assigned in "${classes}"`)
  }
  return value
}

describe('component variants', () => {
  it('only use classes that Tailwind generates with the theme', async () => {
    const compiler = await compile(`@import 'tailwindcss';\n${theme}`, {
      base: fileURLToPath(new URL('.', import.meta.url)),
      onDependency: () => {},
    })
    let previous = compiler.build([])
    const unknown: string[] = []
    const markers = /^(group|peer)(\/[\w-]+)?$/
    for (const candidate of variantClasses().filter((name) => !markers.test(name))) {
      const next = compiler.build([candidate])
      if (next === previous) {
        unknown.push(candidate)
      }
      previous = next
    }
    expect(unknown).toEqual([])
  })
})

describe.each([
  {
    component: 'Button',
    prefix: 'btn',
    soft: 0.12,
    classesFor: (color: string) => buttonVariants({ color: color as never }),
  },
  {
    component: 'Chip',
    prefix: 'chip',
    soft: 0.12,
    classesFor: (color: string) => chipVariants({ color: color as never }),
  },
])('$component text contrast (WCAG AA)', ({ prefix, soft, classesFor }) => {
  const { theme: themeVariables, light, dark } = extractThemeVariables(theme)
  const modes = [
    ['light', false, new Map([...palette, ...themeVariables, ...light])],
    ['dark', true, new Map([...palette, ...themeVariables, ...dark])],
  ] as const

  it.each(modes)('every color is readable in %s mode', (_mode, isDark, variables) => {
    const background = resolveColor('var(--color-background)', variables)
    for (const color of COLORS) {
      const classes = classesFor(color)
      const base = resolveColor(assigned(classes, prefix, isDark), variables)
      const foreground = resolveColor(assigned(classes, `${prefix}-fg`, isDark), variables)
      const text = resolveColor(assigned(classes, `${prefix}-text`, isDark), variables)
      const tinted = composite(base, soft, background)
      expect(contrastRatio(foreground, base), `${color} solid`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(text, background), `${color} outline`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(text, tinted), `${color} soft`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('form controls contrast (WCAG AA)', () => {
  const { theme: themeVariables, light, dark } = extractThemeVariables(theme)
  const modes = [
    ['light', new Map([...palette, ...themeVariables, ...light])],
    ['dark', new Map([...palette, ...themeVariables, ...dark])],
  ] as const

  it.each(modes)('the form control border reaches 3:1 in %s mode', (_mode, variables) => {
    const border = resolveColor('var(--color-input)', variables)
    const background = resolveColor('var(--color-background)', variables)
    expect(checkboxVariants().input()).toContain('border-input')
    expect(radioVariants().input()).toContain('border-input')
    expect(contrastRatio(border, background)).toBeGreaterThanOrEqual(3)
  })

  it.each(modes)('the form field error text reaches 4.5:1 in %s mode', (mode, variables) => {
    const token = mode === 'dark' ? '--color-danger-300' : '--color-danger-700'
    const classes = formFieldVariants().error()
    expect(classes).toContain(mode === 'dark' ? 'dark:text-danger-300' : 'text-danger-700')
    const background = resolveColor('var(--color-background)', variables)
    expect(
      contrastRatio(resolveColor(`var(${token})`, variables), background),
    ).toBeGreaterThanOrEqual(4.5)
  })
})

describe('Switch contrast (WCAG AA)', () => {
  const { theme: themeVariables, light, dark } = extractThemeVariables(theme)
  const modes = [
    ['light', false, new Map([...palette, ...themeVariables, ...light])],
    ['dark', true, new Map([...palette, ...themeVariables, ...dark])],
  ] as const

  it.each(modes)(
    'the track and thumb are distinguishable in %s mode',
    (_mode, isDark, variables) => {
      const background = resolveColor('var(--color-background)', variables)
      const offTrack = resolveColor('var(--color-muted-foreground)', variables)
      expect(contrastRatio(offTrack, background), 'off track').toBeGreaterThanOrEqual(3)
      expect(contrastRatio(background, offTrack), 'off thumb').toBeGreaterThanOrEqual(3)
      for (const color of COLORS) {
        const classes = switchVariants({ color }).root()
        const track = resolveColor(assigned(classes, 'sw', isDark), variables)
        const thumb = resolveColor(assigned(classes, 'sw-fg', isDark), variables)
        const edge = resolveColor(assigned(classes, 'sw-edge', isDark), variables)
        expect(contrastRatio(edge, background), `${color} on edge`).toBeGreaterThanOrEqual(3)
        expect(contrastRatio(thumb, track), `${color} on thumb`).toBeGreaterThanOrEqual(3)
      }
    },
  )
})

describe('Radio contrast (WCAG AA)', () => {
  const { theme: themeVariables, light, dark } = extractThemeVariables(theme)
  const modes = [
    ['light', false, new Map([...palette, ...themeVariables, ...light])],
    ['dark', true, new Map([...palette, ...themeVariables, ...dark])],
  ] as const

  it.each(modes)('the selected border and dot reach 3:1 in %s mode', (_mode, isDark, variables) => {
    const background = resolveColor('var(--color-background)', variables)
    for (const color of COLORS) {
      const mark = resolveColor(assigned(radioVariants({ color }).root(), 'rd', isDark), variables)
      expect(contrastRatio(mark, background), color).toBeGreaterThanOrEqual(3)
    }
  })
})
