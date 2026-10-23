import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
export const CONFIG_FILE = 'doro.json'

export type TargetKind = 'components' | 'composables' | 'lib'

export const DARK_MODES = ['class', 'media', 'both'] as const

export type DarkMode = (typeof DARK_MODES)[number]

export interface DoroConfig {
  paths: Record<TargetKind, string>
  aliases: Record<TargetKind, string>
  css: string
  darkMode: DarkMode
}

export interface ConfigAnswers {
  srcDir: string
  aliasPrefix: string
  components: string
  composables: string
  lib: string
  css: string
  darkMode: DarkMode
}

export const DEFAULT_ANSWERS: ConfigAnswers = {
  srcDir: 'src',
  aliasPrefix: '@',
  components: 'src/components/ui',
  composables: 'src/composables',
  lib: 'src/lib',
  css: 'src/assets/doro-theme.css',
  darkMode: 'both',
}

/**
 * Tells whether a value is a supported dark mode strategy.
 * @param {unknown} value Value to check.
 * @returns {boolean} True for `class`, `media` or `both`.
 */
export function isDarkMode(value: unknown): value is DarkMode {
  return DARK_MODES.includes(value as DarkMode)
}

/**
 * Builds the import alias of a directory that lives inside the aliased source folder.
 * @param {string} dir Directory relative to the project root, e.g. `src/components/ui`.
 * @param {string} srcDir Folder the alias prefix points to, e.g. `src`.
 * @param {string} aliasPrefix Alias prefix, e.g. `@`.
 * @returns {string} Import alias, e.g. `@/components/ui`.
 * @throws {Error} When the directory is outside the source folder.
 */
export function toAlias(dir: string, srcDir: string, aliasPrefix: string): string {
  const normalizedDir = trimSlashes(dir)
  const normalizedSrc = trimSlashes(srcDir)
  if (normalizedDir !== normalizedSrc && !normalizedDir.startsWith(`${normalizedSrc}/`)) {
    throw new Error(
      `"${dir}" must be inside "${srcDir}" so it can be imported with "${aliasPrefix}/".`,
    )
  }
  const rest = normalizedDir.slice(normalizedSrc.length)
  return `${aliasPrefix}${rest}`
}

/**
 * Turns the answers of `init` into a configuration object.
 * @param {ConfigAnswers} answers Folders and alias chosen by the user.
 * @returns {DoroConfig} Configuration to store in `doro.json`.
 */
export function buildConfig(answers: ConfigAnswers): DoroConfig {
  const kinds: TargetKind[] = ['components', 'composables', 'lib']
  const paths = {} as Record<TargetKind, string>
  const aliases = {} as Record<TargetKind, string>
  for (const kind of kinds) {
    paths[kind] = trimSlashes(answers[kind])
    aliases[kind] = toAlias(answers[kind], answers.srcDir, answers.aliasPrefix)
  }
  return { paths, aliases, css: trimSlashes(answers.css), darkMode: answers.darkMode }
}

/**
 * Reads `doro.json` from the project root, filling options added after it was created.
 * @param {string} cwd Project root.
 * @returns {Promise<DoroConfig | null>} Stored configuration, or null when the project has not been initialized.
 * @throws {Error} When `darkMode` has an unsupported value.
 */
export async function readConfig(cwd: string): Promise<DoroConfig | null> {
  try {
    const raw = await readFile(join(cwd, CONFIG_FILE), 'utf8')
    const config = { darkMode: DEFAULT_ANSWERS.darkMode, ...JSON.parse(raw) } as DoroConfig
    if (!isDarkMode(config.darkMode)) {
      throw new Error(
        `Invalid darkMode "${String(config.darkMode)}" in ${CONFIG_FILE}. Use ${DARK_MODES.join(', ')}.`,
      )
    }
    return config
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null
    }
    throw error
  }
}

/**
 * Writes `doro.json` to the project root.
 * @param {string} cwd Project root.
 * @param {DoroConfig} config Configuration to store.
 * @returns {Promise<void>} Resolves once the file is written.
 */
export async function writeConfig(cwd: string, config: DoroConfig): Promise<void> {
  await writeFile(join(cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`)
}

/**
 * Removes leading `./` and trailing slashes from a relative path.
 * @param {string} path Relative path.
 * @returns {string} Normalized path.
 */
function trimSlashes(path: string): string {
  return path.replace(/^\.\//, '').replace(/\/+$/, '')
}
