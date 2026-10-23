import { join } from 'node:path'
import { createTwoFilesPatch } from 'diff'
import type { DoroConfig } from './config.ts'
import { readOptional, renderFile, selectFiles } from './install.ts'
import { isTestFile, type RegistryItem } from './registry.ts'
import { targetPath } from './transform.ts'

export type CompareStatus = 'same' | 'changed' | 'missing'

export interface FileComparison {
  target: string
  status: CompareStatus
  patch: string
}

/**
 * Compares the project copy of an item with the registry version. Test files are only
 * compared when they exist in the project.
 * @param {RegistryItem} item Registry item.
 * @param {string} cwd Project root.
 * @param {string} registryDir Registry directory.
 * @param {DoroConfig} config Project configuration.
 * @returns {Promise<FileComparison[]>} One entry per compared file; `patch` goes from the project copy to the registry version.
 */
export async function compareItem(
  item: RegistryItem,
  cwd: string,
  registryDir: string,
  config: DoroConfig,
): Promise<FileComparison[]> {
  const comparisons: FileComparison[] = []
  for (const file of selectFiles(item, true)) {
    const target = targetPath(file, config)
    const local = await readOptional(join(cwd, target))
    if (local === null && isTestFile(file)) {
      continue
    }
    const upstream = await renderFile(registryDir, file, config)
    if (local === null) {
      comparisons.push({ target, status: 'missing', patch: '' })
    } else if (local === upstream) {
      comparisons.push({ target, status: 'same', patch: '' })
    } else {
      const patch = createTwoFilesPatch(`${target} (local)`, `${target} (doro-ui)`, local, upstream)
      comparisons.push({ target, status: 'changed', patch })
    }
  }
  return comparisons
}

/**
 * Tells whether an item is present in the project, i.e. at least one of its non-test files exists.
 * @param {RegistryItem} item Registry item.
 * @param {string} cwd Project root.
 * @param {DoroConfig} config Project configuration.
 * @returns {Promise<boolean>} True when the item has been added to the project.
 */
export async function isInstalled(
  item: RegistryItem,
  cwd: string,
  config: DoroConfig,
): Promise<boolean> {
  for (const file of selectFiles(item, false)) {
    if ((await readOptional(join(cwd, targetPath(file, config)))) !== null) {
      return true
    }
  }
  return false
}
