import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export type ItemType = 'component' | 'composable' | 'lib' | 'theme'

export interface RegistryItem {
  name: string
  type: ItemType
  description: string
  files: string[]
  dependencies: string[]
  testDependencies: string[]
  registryDependencies: string[]
  notes?: string
}

export interface Registry {
  init: string[]
  items: RegistryItem[]
}

/**
 * Absolute path of the registry bundled with the package, valid from `cli/src` and `dist/cli`.
 * @returns {string} Registry directory.
 */
export function defaultRegistryDir(): string {
  return fileURLToPath(new URL('../../registry', import.meta.url))
}

/**
 * Reads and parses `registry.json` from a registry directory.
 * @param {string} registryDir Directory containing `registry.json` and the item sources.
 * @returns {Promise<Registry>} Parsed registry.
 */
export async function loadRegistry(registryDir: string): Promise<Registry> {
  const raw = await readFile(join(registryDir, 'registry.json'), 'utf8')
  return JSON.parse(raw) as Registry
}

/**
 * Finds a registry item by name.
 * @param {Registry} registry Loaded registry.
 * @param {string} name Item name.
 * @returns {RegistryItem} Matching item.
 * @throws {Error} When no item has that name.
 */
export function getItem(registry: Registry, name: string): RegistryItem {
  const item = registry.items.find((candidate) => candidate.name === name)
  if (!item) {
    throw new Error(`Unknown item "${name}". Run "doro-ui list" to see the available items.`)
  }
  return item
}

/**
 * Expands the requested items with their registry dependencies, ordered so that every
 * dependency comes before the items that need it and each item appears once.
 * @param {Registry} registry Loaded registry.
 * @param {string[]} names Requested item names.
 * @returns {RegistryItem[]} Items to install, dependencies first.
 * @throws {Error} When an item is unknown or the dependencies form a cycle.
 */
export function resolveItems(registry: Registry, names: string[]): RegistryItem[] {
  const ordered: RegistryItem[] = []
  const done = new Set<string>()
  const visiting = new Set<string>()

  /**
   * Depth-first visit that appends an item after its dependencies.
   * @param {string} name Item name to visit.
   * @param {string[]} path Chain of names that led to this item.
   * @returns {void}
   */
  const visit = (name: string, path: string[]): void => {
    if (done.has(name)) {
      return
    }
    if (visiting.has(name)) {
      throw new Error(`Circular dependency: ${[...path, name].join(' -> ')}`)
    }
    const item = getItem(registry, name)
    visiting.add(name)
    for (const dependency of item.registryDependencies) {
      visit(dependency, [...path, name])
    }
    visiting.delete(name)
    done.add(name)
    ordered.push(item)
  }

  for (const name of names) {
    visit(name, [])
  }
  return ordered
}

/**
 * Tells whether a registry file is a test that is only copied on request.
 * @param {string} file Registry-relative file path.
 * @returns {boolean} True for `*.test.ts` files.
 */
export function isTestFile(file: string): boolean {
  return file.endsWith('.test.ts')
}
