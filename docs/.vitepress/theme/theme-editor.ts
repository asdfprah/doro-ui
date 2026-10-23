import { checkTheme, type ContrastResult } from '../../../cli/src/theme/check.ts'
import { contrastRatio, oklchToLinearRgb, type Oklch } from '../../../cli/src/theme/color.ts'
import { extractThemeVariables } from '../../../cli/src/theme/stylesheet.ts'
import { resolveColor, type Variables } from '../../../cli/src/theme/values.ts'

export const ROLE_TOKENS = ['primary', 'secondary', 'accent'] as const
export const STATUS_TOKENS = ['danger', 'success'] as const
export const SURFACE_TOKENS = [
  'background',
  'foreground',
  'muted',
  'muted-foreground',
  'border',
  'input',
] as const
export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const

export type RoleToken = (typeof ROLE_TOKENS)[number]
export type StatusToken = (typeof STATUS_TOKENS)[number]
export type SurfaceToken = (typeof SURFACE_TOKENS)[number]
export type Mode = 'light' | 'dark'

/**
 * Editable values of a theme.
 * @property {Record<RoleToken, string>} roles CSS color of each role with a computed scale.
 * @property {Record<StatusToken, string>} status Tailwind hue used for the scale of each status color.
 * @property {Record<SurfaceToken, string>} light CSS color of each surface token in light mode.
 * @property {Record<SurfaceToken, string>} dark CSS color of each surface token in dark mode.
 */
export interface ThemeDraft {
  roles: Record<RoleToken, string>
  status: Record<StatusToken, string>
  light: Record<SurfaceToken, string>
  dark: Record<SurfaceToken, string>
}

/**
 * Contrast of a pair of tokens against the minimum ratio it needs.
 * @property {number} minimum Ratio the pair must reach: 4.5 for text, 3 for control borders.
 */
export interface EditorResult extends ContrastResult {
  minimum: number
}

export const INPUT_MINIMUM = 3

/**
 * Reads the editable values of a theme stylesheet.
 * @param {string} css Theme stylesheet.
 * @returns {ThemeDraft} Values declared by the theme.
 * @throws {Error} When the theme does not declare one of the editable tokens.
 */
export function readDraft(css: string): ThemeDraft {
  const { light, dark } = extractThemeVariables(css)

  /**
   * Reads a declared variable.
   * @param {Map<string, string>} variables Variables of one mode.
   * @param {string} name Variable name.
   * @returns {string} Declared value.
   */
  const read = (variables: Map<string, string>, name: string): string => {
    const value = variables.get(name)
    if (value === undefined) throw new Error(`The theme does not declare ${name}.`)
    return value
  }

  /**
   * Reads the Tailwind hue of a status scale from its 50 step.
   * @param {StatusToken} token Status token.
   * @returns {string} Tailwind hue name.
   */
  const hue = (token: StatusToken): string => {
    const step = read(light, `--${token}-50`)
    const match = /--color-([a-z]+)-50\b/.exec(step)
    if (!match?.[1]) throw new Error(`--${token}-50 does not use a Tailwind color.`)
    return match[1]
  }

  return {
    roles: Object.fromEntries(
      ROLE_TOKENS.map((token) => [token, read(light, `--${token}`)]),
    ) as Record<RoleToken, string>,
    status: Object.fromEntries(STATUS_TOKENS.map((token) => [token, hue(token)])) as Record<
      StatusToken,
      string
    >,
    light: Object.fromEntries(
      SURFACE_TOKENS.map((token) => [token, read(light, `--${token}`)]),
    ) as Record<SurfaceToken, string>,
    dark: Object.fromEntries(
      SURFACE_TOKENS.map((token) => [token, read(dark, `--${token}`)]),
    ) as Record<SurfaceToken, string>,
  }
}

/**
 * Writes the CSS that turns the defaults into the draft, with only the values that changed.
 * @param {ThemeDraft} draft Edited values.
 * @param {ThemeDraft} defaults Values of the original theme.
 * @returns {string} CSS with a `:root` and a `.dark` block, or an empty string without changes.
 */
export function overridesCss(draft: ThemeDraft, defaults: ThemeDraft): string {
  const root: string[] = []
  const darkBlock: string[] = []
  for (const token of ROLE_TOKENS) {
    if (draft.roles[token] !== defaults.roles[token]) {
      root.push(`--${token}: ${draft.roles[token]};`)
    }
  }
  for (const token of STATUS_TOKENS) {
    if (draft.status[token] !== defaults.status[token]) {
      for (const step of SCALE_STEPS) {
        root.push(`--${token}-${step}: var(--color-${draft.status[token]}-${step});`)
      }
    }
  }
  for (const token of SURFACE_TOKENS) {
    if (draft.light[token] !== defaults.light[token]) {
      root.push(`--${token}: ${draft.light[token]};`)
    }
    if (draft.dark[token] !== defaults.dark[token]) {
      darkBlock.push(`--${token}: ${draft.dark[token]};`)
    }
  }
  const blocks: string[] = []
  if (root.length > 0) blocks.push(`:root {\n${root.map((line) => `  ${line}`).join('\n')}\n}`)
  if (darkBlock.length > 0) {
    blocks.push(`.dark {\n${darkBlock.map((line) => `  ${line}`).join('\n')}\n}`)
  }
  return blocks.join('\n\n')
}

/**
 * Resolves the variables of a theme for each mode, on top of the Tailwind palette.
 * @param {string} css Theme stylesheet, including any overrides.
 * @param {Variables} palette Tailwind palette variables.
 * @returns {Record<Mode, Variables>} Variables available in each mode.
 */
export function themeVariables(css: string, palette: Variables): Record<Mode, Variables> {
  const { theme, light, dark } = extractThemeVariables(css)
  return {
    light: new Map([...palette, ...theme, ...light]),
    dark: new Map([...palette, ...theme, ...dark]),
  }
}

/**
 * Checks the text contrast of a theme, like `doro-ui theme check`, plus the 3:1 contrast that
 * the borders of form controls need against the background.
 * @param {string} css Theme stylesheet, including any overrides.
 * @param {Variables} palette Tailwind palette variables.
 * @returns {{ results: EditorResult[], errors: string[] }} Checked pairs and the pairs that could not be resolved.
 */
export function evaluateTheme(
  css: string,
  palette: Variables,
): { results: EditorResult[]; errors: string[] } {
  const { results, errors } = checkTheme(css, palette)
  const editorResults: EditorResult[] = results.map((result) => ({ ...result, minimum: 4.5 }))
  const messages = errors.map(
    (error) => `${error.mode}: ${error.foreground} on ${error.background}: ${error.error}`,
  )
  const variables = themeVariables(css, palette)
  for (const mode of ['light', 'dark'] as const) {
    try {
      const ratio = contrastRatio(
        resolveColor('var(--color-input)', variables[mode]),
        resolveColor('var(--color-background)', variables[mode]),
      )
      editorResults.push({
        mode,
        foreground: '--color-input',
        background: '--color-background',
        ratio,
        passes: ratio >= INPUT_MINIMUM,
        minimum: INPUT_MINIMUM,
      })
    } catch (error) {
      messages.push(`${mode}: --color-input on --color-background: ${(error as Error).message}`)
    }
  }
  return { results: editorResults, errors: messages }
}

/**
 * Converts a color to a `#rrggbb` hexadecimal string, clipped to sRGB and without alpha.
 * @param {Oklch} color Color in OKLCH.
 * @returns {string} Hexadecimal color.
 */
export function toHex(color: Oklch): string {
  return `#${oklchToLinearRgb(color)
    .map((channel) => {
      const encoded = channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055
      return Math.round(Math.min(1, Math.max(0, encoded)) * 255)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')}`
}

/**
 * Resolves a CSS color value to hexadecimal, or returns null when it cannot be resolved.
 * @param {string} value CSS color value.
 * @param {Variables} variables Variables available to `var()`.
 * @returns {string | null} Hexadecimal color or null.
 */
export function hexOf(value: string, variables: Variables): string | null {
  try {
    return toHex(resolveColor(value, variables))
  } catch {
    return null
  }
}

/**
 * Lists the Tailwind hues of a palette, such as `red` or `indigo`.
 * @param {Variables} palette Tailwind palette variables.
 * @returns {string[]} Hue names that have a full 50–950 scale.
 */
export function paletteHues(palette: Variables): string[] {
  const hues = new Set<string>()
  for (const name of palette.keys()) {
    const hue = /^--color-([a-z]+)-950$/.exec(name)?.[1]
    if (hue) hues.add(hue)
  }
  return [...hues]
}
