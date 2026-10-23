import { join } from 'node:path'
import type { DarkMode, DoroConfig, TargetKind } from './config.ts'

const TARGET_KINDS: readonly TargetKind[] = ['components', 'composables', 'lib']

const INTERNAL_IMPORT = /(['"])@doro\/(components|composables|lib)(?=[/'"])/g

const CLASS_VARIANT = '@custom-variant dark (&:where(.dark, .dark *));'

const MEDIA_VARIANT = '@custom-variant dark (@media (prefers-color-scheme: dark));'

const BOTH_VARIANT = `@custom-variant dark {
  &:where(.dark, .dark *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where(:not(.light, .light *)) {
      @slot;
    }
  }
}`

const DARK_BLOCK = /^\.dark \{\n([\s\S]*?)^\}\n/m

/**
 * Maps a registry file to its destination inside the project.
 * @param {string} file Registry-relative path, e.g. `components/Button/Button.vue`.
 * @param {DoroConfig} config Project configuration.
 * @returns {string} Project-relative destination path.
 * @throws {Error} When the file is not under a known registry folder.
 */
export function targetPath(file: string, config: DoroConfig): string {
  if (file === 'theme.css') {
    return config.css
  }
  const [root, ...rest] = file.split('/')
  const kind = TARGET_KINDS.find((candidate) => candidate === root)
  if (!kind || rest.length === 0) {
    throw new Error(`Registry file "${file}" is not inside components/, composables/ or lib/.`)
  }
  return join(config.paths[kind], ...rest)
}

/**
 * Replaces the internal `@doro/...` imports with the aliases configured in the project.
 * @param {string} source File contents.
 * @param {DoroConfig} config Project configuration.
 * @returns {string} Contents with project imports.
 */
export function rewriteImports(source: string, config: DoroConfig): string {
  return source.replace(INTERNAL_IMPORT, (_match: string, quote: string, kind: TargetKind) => {
    return `${quote}${config.aliases[kind]}`
  })
}

/**
 * Adapts the registry theme, written for the `class` strategy, to the configured dark mode:
 * `class` keeps the `.dark` class, `media` follows the operating system and `both` follows the
 * operating system unless `.dark` or `.light` is set on an ancestor.
 * @param {string} css Registry theme contents.
 * @param {DarkMode} mode Dark mode strategy.
 * @returns {string} Theme contents for the project.
 * @throws {Error} When the theme does not have the expected dark variant or `.dark` rule.
 */
export function applyDarkMode(css: string, mode: DarkMode): string {
  const block = DARK_BLOCK.exec(css)
  if (!css.includes(CLASS_VARIANT) || !block) {
    throw new Error('theme.css must declare the class dark variant and a top-level .dark rule.')
  }
  if (mode === 'class') {
    return css
  }
  const body = (block[1] ?? '').replace(/^(?=.)/gm, '  ')
  const media = `@media (prefers-color-scheme: dark) {\n  :root${mode === 'both' ? ':not(.light)' : ''} {\n${body}  }\n}\n`
  const tokens = mode === 'both' ? `${media}\n${block[0]}` : media
  return css
    .replace(CLASS_VARIANT, mode === 'both' ? BOTH_VARIANT : MEDIA_VARIANT)
    .replace(block[0], tokens)
}

/**
 * Turns a registry file into the contents written in the project.
 * @param {string} file Registry-relative file path.
 * @param {string} source Registry file contents.
 * @param {DoroConfig} config Project configuration.
 * @returns {string} Project file contents.
 */
export function transformFile(file: string, source: string, config: DoroConfig): string {
  if (file === 'theme.css') {
    return applyDarkMode(source, config.darkMode)
  }
  return rewriteImports(source, config)
}
