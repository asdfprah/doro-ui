import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { contrastRatio } from './color.ts'
import { extractThemeVariables } from './stylesheet.ts'
import { resolveColor, type Variables } from './values.ts'

export const WCAG_AA = 4.5

export type ThemeMode = 'light' | 'dark'

export interface ContrastResult {
  mode: ThemeMode
  foreground: string
  background: string
  ratio: number
  passes: boolean
}

export interface ContrastError {
  mode: ThemeMode
  foreground: string
  background: string
  error: string
}

const SURFACE_PAIRS: ReadonlyArray<[string, string]> = [
  ['--color-foreground', '--color-background'],
  ['--color-muted-foreground', '--color-background'],
  ['--color-foreground', '--color-muted'],
]

/**
 * Lists the text and background tokens that must be readable together: every
 * `--color-X-foreground` with its `--color-X`, plus the surface pairs that exist in the theme.
 * @param {ReadonlyMap<string, string>} theme Variables declared in `@theme`.
 * @returns {Array<[string, string]>} Pairs of foreground and background token names.
 */
export function contrastPairs(theme: ReadonlyMap<string, string>): Array<[string, string]> {
  const pairs: Array<[string, string]> = []
  for (const name of theme.keys()) {
    const base = /^(--color-.+)-foreground$/.exec(name)?.[1]
    if (base && theme.has(base)) {
      pairs.push([name, base])
    }
  }
  for (const [foreground, background] of SURFACE_PAIRS) {
    if (theme.has(foreground) && theme.has(background)) {
      pairs.push([foreground, background])
    }
  }
  return pairs
}

/**
 * Resolves every contrast pair of a theme in light and dark mode and checks it against WCAG AA.
 * @param {string} css Theme stylesheet.
 * @param {Variables} palette Tailwind palette variables the theme may reference.
 * @returns {{ results: ContrastResult[], errors: ContrastError[] }} Checked pairs and pairs that could not be resolved.
 */
export function checkTheme(
  css: string,
  palette: Variables,
): { results: ContrastResult[]; errors: ContrastError[] } {
  const { theme, light, dark } = extractThemeVariables(css)
  const results: ContrastResult[] = []
  const errors: ContrastError[] = []
  const modes: Array<[ThemeMode, Map<string, string>]> = [
    ['light', new Map([...palette, ...theme, ...light])],
    ['dark', new Map([...palette, ...theme, ...dark])],
  ]
  for (const [mode, variables] of modes) {
    for (const [foreground, background] of contrastPairs(theme)) {
      try {
        const ratio = contrastRatio(
          resolveColor(`var(${foreground})`, variables),
          resolveColor(`var(${background})`, variables),
        )
        results.push({ mode, foreground, background, ratio, passes: ratio >= WCAG_AA })
      } catch (error) {
        errors.push({ mode, foreground, background, error: (error as Error).message })
      }
    }
  }
  return { results, errors }
}

/**
 * Reads the color variables of the Tailwind version installed in a project.
 * @param {string} cwd Project root.
 * @returns {Promise<Map<string, string>>} Variables declared in Tailwind's `theme.css`.
 * @throws {Error} When Tailwind CSS is not installed in the project.
 */
export async function readTailwindPalette(cwd: string): Promise<Map<string, string>> {
  let path: string
  try {
    path = createRequire(join(cwd, 'package.json')).resolve('tailwindcss/theme.css')
  } catch {
    throw new Error('Tailwind CSS v4 is not installed in this project.')
  }
  return extractThemeVariables(await readFile(path, 'utf8')).theme
}
