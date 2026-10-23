import { log } from '@clack/prompts'
import { compareItem, isInstalled, type FileComparison } from '../compare.ts'
import { readConfig } from '../config.ts'
import { getItem, loadRegistry, type RegistryItem } from '../registry.ts'

export interface DiffOptions {
  cwd: string
  registryDir: string
  names: string[]
}

/**
 * Shows how the project copies differ from the registry. Without names it summarizes every
 * added item; with names it prints the full patch of each one.
 * @param {DiffOptions} options Project, registry and items to compare.
 * @returns {Promise<boolean>} True when at least one file differs or is missing.
 * @throws {Error} When the project has no `doro.json`.
 */
export async function diff(options: DiffOptions): Promise<boolean> {
  const config = await readConfig(options.cwd)
  if (!config) {
    throw new Error('No doro.json found. Run "doro-ui init" first.')
  }
  const registry = await loadRegistry(options.registryDir)
  const detailed = options.names.length > 0

  let items: RegistryItem[]
  if (detailed) {
    items = options.names.map((name) => getItem(registry, name))
  } else {
    items = []
    for (const item of registry.items) {
      if (await isInstalled(item, options.cwd, config)) {
        items.push(item)
      }
    }
  }

  let differs = false
  for (const item of items) {
    const comparisons = await compareItem(item, options.cwd, options.registryDir, config)
    const changed = comparisons.filter((comparison) => comparison.status !== 'same')
    if (changed.length === 0) {
      if (detailed) {
        log.success(`${item.name}: up to date`)
      }
      continue
    }
    differs = true
    log.warn(`${item.name}: ${changed.map(describe).join(', ')}`)
    if (detailed) {
      for (const comparison of changed) {
        if (comparison.patch) {
          process.stdout.write(`${comparison.patch}\n`)
        }
      }
    }
  }
  if (!detailed && !differs) {
    log.success('Every added item matches doro-ui.')
  }
  return differs
}

/**
 * Describes a file that differs from the registry.
 * @param {FileComparison} comparison File comparison.
 * @returns {string} Short description.
 */
function describe(comparison: FileComparison): string {
  return comparison.status === 'missing'
    ? `${comparison.target} (missing)`
    : `${comparison.target} (changed)`
}
