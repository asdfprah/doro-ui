import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { buildConfig, DEFAULT_ANSWERS, type DoroConfig } from '../src/config.ts'
import type { Registry, RegistryItem } from '../src/registry.ts'

/**
 * Creates an empty temporary directory.
 * @param {string} prefix Directory name prefix.
 * @returns {Promise<string>} Absolute path of the new directory.
 */
export function tempDir(prefix: string): Promise<string> {
  return mkdtemp(join(tmpdir(), `doro-${prefix}-`))
}

/**
 * Writes a set of files below a root directory, creating folders as needed.
 * @param {string} root Root directory.
 * @param {Record<string, string>} files Contents keyed by root-relative path.
 * @returns {Promise<void>} Resolves once every file is written.
 */
export async function writeFiles(root: string, files: Record<string, string>): Promise<void> {
  for (const [path, contents] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true })
    await writeFile(join(root, path), contents)
  }
}

/**
 * Builds a registry item with empty defaults.
 * @param {Partial<RegistryItem> & { name: string }} item Fields to set.
 * @returns {RegistryItem} Complete registry item.
 */
export function makeItem(item: Partial<RegistryItem> & { name: string }): RegistryItem {
  return {
    type: 'component',
    description: item.name,
    files: [],
    dependencies: [],
    testDependencies: [],
    registryDependencies: [],
    ...item,
  }
}

/**
 * Creates a temporary registry with a utility, a component that depends on it and its test.
 * @returns {Promise<{ registryDir: string, registry: Registry }>} Registry directory and contents.
 */
export async function createFixtureRegistry(): Promise<{
  registryDir: string
  registry: Registry
}> {
  const registryDir = await tempDir('registry')
  const registry: Registry = {
    init: ['cn'],
    items: [
      makeItem({
        name: 'cn',
        type: 'lib',
        files: ['lib/cn.ts'],
        dependencies: ['clsx'],
      }),
      makeItem({
        name: 'badge',
        files: ['components/Badge/Badge.vue', 'components/Badge/Badge.test.ts'],
        dependencies: ['tailwind-variants'],
        testDependencies: ['vitest'],
        registryDependencies: ['cn'],
      }),
    ],
  }
  await writeFiles(registryDir, {
    'registry.json': JSON.stringify(registry),
    'lib/cn.ts': 'export const cn = () => ""\n',
    'components/Badge/Badge.vue':
      '<script setup lang="ts">\nimport { cn } from \'@doro/lib/cn\'\n</script>\n',
    'components/Badge/Badge.test.ts': "import Badge from '@doro/components/Badge/Badge.vue'\n",
  })
  return { registryDir, registry }
}

/**
 * Configuration produced by `init --yes`.
 * @returns {DoroConfig} Default configuration.
 */
export function defaultConfig(): DoroConfig {
  return buildConfig(DEFAULT_ANSWERS)
}
