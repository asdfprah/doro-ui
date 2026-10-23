import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { defaultRegistryDir, isTestFile, loadRegistry, type RegistryItem } from '../src/registry.ts'

const registryDir = defaultRegistryDir()
const registry = await loadRegistry(registryDir)
const BUILT_IN_PACKAGES = new Set(['vue'])
const IMPORT_PATTERN = /(?:from\s+|import\s+|import\()\s*['"]([^'"]+)['"]/g

/**
 * Lists every file of the registry except the manifest, relative to the registry root.
 * @param {string} dir Directory to walk.
 * @returns {Promise<string[]>} Registry-relative file paths.
 */
async function listRegistryFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(registryDir, join(entry.parentPath, entry.name)))
    .filter((file) => file !== 'registry.json')
}

/**
 * Extracts the import specifiers of a source file.
 * @param {string} source File contents.
 * @returns {string[]} Imported module specifiers.
 */
function importsOf(source: string): string[] {
  return [...source.matchAll(IMPORT_PATTERN)].map((match) => match[1] ?? '')
}

/**
 * Turns a bare import specifier into its package name.
 * @param {string} specifier Import specifier, e.g. `@vue/test-utils` or `tailwind-merge/x`.
 * @returns {string} Package name.
 */
function packageName(specifier: string): string {
  const parts = specifier.split('/')
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] ?? '')
}

/**
 * Finds the item that owns a registry file, resolving extensionless imports.
 * @param {string} path Registry-relative path without the `@doro/` prefix.
 * @returns {RegistryItem | undefined} Owning item.
 */
function ownerOf(path: string): RegistryItem | undefined {
  const candidates = [path, `${path}.ts`, `${path}/index.ts`]
  return registry.items.find((item) => item.files.some((file) => candidates.includes(file)))
}

describe('registry.json', () => {
  it('has unique names and valid init and registry dependencies', () => {
    const names = registry.items.map((item) => item.name)
    expect(new Set(names).size).toBe(names.length)
    for (const name of [
      ...registry.init,
      ...registry.items.flatMap((item) => item.registryDependencies),
    ]) {
      expect(names).toContain(name)
    }
  })

  it('lists every registry file exactly once', async () => {
    const listed = registry.items.flatMap((item) => item.files)
    expect(new Set(listed).size).toBe(listed.length)
    expect([...listed].sort()).toEqual((await listRegistryFiles(registryDir)).sort())
  })

  it.each(registry.items.map((item) => [item.name, item]))(
    '%s declares everything its files import',
    async (_name, item) => {
      for (const file of item.files) {
        const source = await readFile(join(registryDir, file), 'utf8')
        for (const specifier of importsOf(source)) {
          if (specifier.startsWith('.') || specifier.startsWith('node:')) {
            continue
          }
          if (specifier.startsWith('@doro/')) {
            const owner = ownerOf(specifier.slice('@doro/'.length))
            expect(owner, `${file} imports ${specifier}`).toBeDefined()
            if (owner && owner.name !== item.name) {
              expect(item.registryDependencies, `${file} imports ${specifier}`).toContain(
                owner.name,
              )
            }
            continue
          }
          const name = packageName(specifier)
          if (BUILT_IN_PACKAGES.has(name)) {
            continue
          }
          const declared = isTestFile(file)
            ? [...item.dependencies, ...item.testDependencies]
            : item.dependencies
          expect(declared, `${file} imports ${specifier}`).toContain(name)
        }
      }
    },
  )
})
