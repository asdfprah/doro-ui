import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { compile } from '@tailwindcss/node'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../cli/src/theme/color.ts'
import { extractThemeVariables } from '../cli/src/theme/stylesheet.ts'
import { resolveColor } from '../cli/src/theme/values.ts'
import { buttonVariants } from '../registry/components/Button/button.variants'
import { buttonGroupVariants } from '../registry/components/ButtonGroup/button-group.variants'
import { spinnerVariants } from '../registry/components/Spinner/spinner.variants'

const THEME_PATH = fileURLToPath(new URL('../registry/theme.css', import.meta.url))
const theme = readFileSync(THEME_PATH, 'utf8')
const palette = extractThemeVariables(
  readFileSync(createRequire(import.meta.url).resolve('tailwindcss/theme.css'), 'utf8'),
).theme
const COLORS = ['primary', 'secondary', 'accent', 'danger', 'success', 'neutral'] as const
const VARIANTS = ['solid', 'outline', 'soft', 'ghost'] as const
const SIZES = ['sm', 'md', 'lg', 'icon'] as const

/**
 * Collects every class the component variants can produce.
 * @returns {string[]} Unique class names.
 */
function variantClasses(): string[] {
  const outputs: string[] = []
  for (const color of COLORS) {
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        outputs.push(buttonVariants({ color, variant, size }))
      }
    }
  }
  for (const orientation of ['horizontal', 'vertical'] as const) {
    outputs.push(buttonGroupVariants({ orientation }))
  }
  for (const size of ['sm', 'md', 'lg'] as const) {
    const slots = spinnerVariants({ size })
    outputs.push(slots.root(), slots.icon(), slots.track(), slots.indicator())
  }
  return [...new Set(outputs.join(' ').split(/\s+/).filter(Boolean))]
}

describe('component variants', () => {
  it('only use classes that Tailwind generates with the theme', async () => {
    const compiler = await compile(`@import 'tailwindcss';\n${theme}`, {
      base: fileURLToPath(new URL('.', import.meta.url)),
      onDependency: () => {},
    })
    let previous = compiler.build([])
    const unknown: string[] = []
    for (const candidate of variantClasses()) {
      const next = compiler.build([candidate])
      if (next === previous) {
        unknown.push(candidate)
      }
      previous = next
    }
    expect(unknown).toEqual([])
  })
})

describe('button text tones', () => {
  const { theme: themeVariables, light, dark } = extractThemeVariables(theme)
  const modes = [
    [
      'light',
      /(?:^|\s)\[--btn-text:var\((--[\w-]+)\)\]/,
      new Map([...palette, ...themeVariables, ...light]),
    ],
    [
      'dark',
      /dark:\[--btn-text:var\((--[\w-]+)\)\]/,
      new Map([...palette, ...themeVariables, ...dark]),
    ],
  ] as const

  it.each(modes)(
    'outline, soft and ghost text reaches WCAG AA on the background in %s mode',
    (_mode, pattern, variables) => {
      const background = resolveColor('var(--color-background)', variables)
      for (const color of COLORS) {
        const classes = buttonVariants({ color })
        const token =
          pattern.exec(classes)?.[1] ?? /\[--btn-text:var\((--[\w-]+)\)\]/.exec(classes)?.[1]
        expect(token, color).toBeDefined()
        const text = resolveColor(`var(${token})`, variables)
        expect(contrastRatio(text, background), `${color}: ${token}`).toBeGreaterThanOrEqual(4.5)
      }
    },
  )
})
