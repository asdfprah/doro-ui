import { join } from 'node:path'
import type { DoroConfig, TargetKind } from './config.ts'

const TARGET_KINDS: readonly TargetKind[] = ['components', 'composables', 'lib']

const INTERNAL_IMPORT = /(['"])@doro\/(components|composables|lib)(?=[/'"])/g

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
