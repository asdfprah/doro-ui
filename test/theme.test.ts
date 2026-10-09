import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { compile, optimize } from '@tailwindcss/node'
import { describe, expect, it } from 'vitest'
import { deltaE } from '../cli/src/theme/color.ts'
import { checkTheme } from '../cli/src/theme/check.ts'
import { extractThemeVariables } from '../cli/src/theme/stylesheet.ts'
import { resolveColor } from '../cli/src/theme/values.ts'
import { applyDarkMode } from '../cli/src/transform.ts'

const THEME_PATH = fileURLToPath(new URL('../registry/theme.css', import.meta.url))
const theme = readFileSync(THEME_PATH, 'utf8')
const palette = extractThemeVariables(
  readFileSync(createRequire(import.meta.url).resolve('tailwindcss/theme.css'), 'utf8'),
).theme
const { theme: themeVariables, light } = extractThemeVariables(theme)
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

/**
 * Compiles a theme on top of Tailwind and generates the CSS for the given classes.
 * @param {string[]} candidates Class names to generate.
 * @param {string} [themeCss] Theme contents; defaults to the registry theme.
 * @returns {Promise<string>} Generated CSS.
 */
async function build(candidates: string[], themeCss: string = theme): Promise<string> {
  const compiler = await compile(`@import 'tailwindcss';\n${themeCss}`, {
    base: fileURLToPath(new URL('.', import.meta.url)),
    onDependency: () => {},
  })
  return compiler.build(candidates)
}

/**
 * Resolves a theme variable in light mode, optionally overriding some `:root` values.
 * @param {string} name Variable name, e.g. `--color-primary-200`.
 * @param {Record<string, string>} [overrides] Values that replace or extend `:root`.
 * @returns {import('../cli/src/theme/color.ts').Oklch} Resolved color.
 */
function resolveLight(name: string, overrides: Record<string, string> = {}) {
  const variables = new Map([...palette, ...themeVariables, ...light, ...Object.entries(overrides)])
  return resolveColor(`var(${name})`, variables)
}

describe('theme.css with Tailwind', () => {
  it('generates utilities for semantic tokens that read the theme variables', async () => {
    const css = await build(['bg-primary', 'text-primary-foreground', 'border-input', 'bg-overlay'])
    expect(css).toMatch(/\.bg-primary \{\s*background-color: var\(--primary\);/)
    expect(css).toMatch(
      /\.text-primary-foreground \{\s*color: var\(\s*--primary-foreground,\s*oklch\(from var\(--primary\)/,
    )
    expect(css).toMatch(/\.border-input \{\s*border-color: var\(--input\);/)
    expect(css).toMatch(/\.bg-overlay \{\s*background-color: var\(--overlay\);/)
  })

  it('generates scales that use the explicit variable or compute it from the base color', async () => {
    const css = await build(['bg-primary-200', 'text-danger-700'])
    expect(css).toMatch(
      /\.bg-primary-200 \{\s*background-color: var\(\s*--primary-200,\s*oklch\(from var\(--primary\) calc\(l \+ \(1 - l\) \* 0\.7\) calc\(c \* 0\.34\) h\)\s*\);/,
    )
    expect(css).toMatch(/\.text-danger-700 \{\s*color: var\(\s*--danger-700,/)
  })

  it('emits the palette colors the theme variables point to', async () => {
    const css = await build([])
    for (const name of ['--color-red-600', '--color-green-700', '--color-slate-950']) {
      expect(css).toContain(`${name}: oklch(`)
    }
  })

  it('supports opacity modifiers on tokens', async () => {
    const css = await build(['hover:bg-primary/90'])
    expect(css).toContain('color-mix(in oklab, var(--primary) 90%, transparent)')
  })

  it('keeps relative colors after minification', async () => {
    const { code } = optimize(await build(['bg-primary-100']), { minify: true })
    expect(code).toContain('oklch(from var(--primary) calc(l + (1 - l) * .84) calc(c * .15) h)')
  })

  it('switches dark variants with the .dark class', async () => {
    const css = await build(['dark:bg-muted'])
    expect(css).toContain(':where(.dark, .dark *)')
    expect(css).not.toContain('prefers-color-scheme')
  })
})

describe('theme.css adapted to each dark mode', () => {
  it('media: dark variants and tokens follow the system preference', async () => {
    const css = await build(['dark:bg-muted'], applyDarkMode(theme, 'media'))
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\) \{\s*\.dark\\:bg-muted \{/)
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\) \{\s*:root \{\s*color-scheme: dark;/)
    expect(css).not.toContain(':where(.dark')
  })

  it('both: the system preference applies unless .light or .dark is set', async () => {
    const css = await build(['dark:bg-muted'], applyDarkMode(theme, 'both'))
    expect(css).toContain(':where(.dark, .dark *)')
    expect(css).toContain(':where(:not(.light, .light *))')
    expect(css).toMatch(
      /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\.light\) \{\s*color-scheme: dark;/,
    )
    expect(css).toMatch(/\n\.dark \{\s*color-scheme: dark;/)
  })
})

describe('theme.css contrast', () => {
  it.each(['class', 'media', 'both'] as const)(
    'every text token reaches WCAG AA in light and dark mode (%s)',
    (mode) => {
      const { results, errors } = checkTheme(applyDarkMode(theme, mode), palette)
      expect(errors).toEqual([])
      expect(results.length).toBeGreaterThanOrEqual(18)
      expect(results.filter((result) => !result.passes)).toEqual([])
    },
  )
})

describe('theme.css scales', () => {
  it.each(['blue', 'violet', 'red', 'green', 'cyan', 'orange', 'pink'])(
    'computed from %s-500 stay close to the Tailwind palette',
    (hue) => {
      for (const step of STEPS) {
        const computed = resolveLight(`--color-primary-${step}`, {
          '--primary': `var(--color-${hue}-500)`,
        })
        const expected = resolveColor(`var(--color-${hue}-${step})`, palette)
        expect(deltaE(computed, expected), `${hue}-${step}`).toBeLessThan(0.07)
      }
    },
  )

  it.each(['primary', 'secondary', 'accent', 'danger', 'success'])(
    '%s gets darker at every step',
    (intent) => {
      const lightness = STEPS.map((step) => resolveLight(`--color-${intent}-${step}`).l)
      for (let index = 1; index < lightness.length; index += 1) {
        expect(lightness[index]).toBeLessThan(lightness[index - 1] ?? 1)
      }
    },
  )

  it('respects the steps defined explicitly and computes the rest', () => {
    const overrides = { '--primary-100': '#123456' }
    expect(resolveLight('--color-primary-100', overrides)).toEqual(resolveColor('#123456', palette))
    expect(resolveLight('--color-primary-200', overrides)).toEqual(
      resolveLight('--color-primary-200'),
    )
    expect(resolveLight('--color-primary-500')).toEqual(resolveLight('--color-blue-600'))
  })

  it('uses the Tailwind palettes defined for danger and success', () => {
    expect(resolveLight('--color-danger-200')).toEqual(resolveLight('--color-red-200'))
    expect(resolveLight('--color-danger')).toEqual(resolveLight('--color-red-600'))
    expect(resolveLight('--color-success')).toEqual(resolveLight('--color-green-700'))
  })
})
