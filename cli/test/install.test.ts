import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  collectDependencies,
  copyItems,
  detectPackageManager,
  installCommand,
  missingPackages,
} from '../src/install.ts'
import { resolveItems, type Registry } from '../src/registry.ts'
import { createFixtureRegistry, defaultConfig, tempDir, writeFiles } from './helpers.ts'

const config = defaultConfig()
let registryDir: string
let registry: Registry
let cwd: string

beforeEach(async () => {
  ;({ registryDir, registry } = await createFixtureRegistry())
  cwd = await tempDir('project')
})

describe('copyItems', () => {
  it('copies dependencies first, rewrites imports and leaves tests out by default', async () => {
    const items = resolveItems(registry, ['badge'])
    const results = await copyItems(items, {
      cwd,
      registryDir,
      config,
      overwrite: false,
      withTests: false,
    })

    expect(results).toEqual([
      { item: 'cn', target: 'src/lib/cn.ts', status: 'created' },
      { item: 'badge', target: 'src/components/ui/Badge/Badge.vue', status: 'created' },
    ])
    const badge = await readFile(join(cwd, 'src/components/ui/Badge/Badge.vue'), 'utf8')
    expect(badge).toContain("import { cn } from '@/lib/cn'")
  })

  it('copies tests when requested', async () => {
    const results = await copyItems(resolveItems(registry, ['badge']), {
      cwd,
      registryDir,
      config,
      overwrite: false,
      withTests: true,
    })
    expect(results.map((result) => result.target)).toContain(
      'src/components/ui/Badge/Badge.test.ts',
    )
  })

  it('reports unchanged files and keeps local edits unless overwrite is set', async () => {
    const items = resolveItems(registry, ['cn'])
    const options = { cwd, registryDir, config, overwrite: false, withTests: false }
    await copyItems(items, options)

    expect((await copyItems(items, options))[0]?.status).toBe('unchanged')

    const target = join(cwd, 'src/lib/cn.ts')
    await writeFile(target, 'local edit\n')
    expect((await copyItems(items, options))[0]?.status).toBe('skipped')
    expect(await readFile(target, 'utf8')).toBe('local edit\n')

    expect((await copyItems(items, { ...options, overwrite: true }))[0]?.status).toBe('updated')
    expect(await readFile(target, 'utf8')).toBe('export const cn = () => ""\n')
  })
})

describe('collectDependencies', () => {
  it('collects unique packages and test packages only when requested', () => {
    const items = resolveItems(registry, ['badge'])
    expect(collectDependencies(items, false)).toEqual({
      dependencies: ['clsx', 'tailwind-variants'],
      devDependencies: [],
    })
    expect(collectDependencies(items, true).devDependencies).toEqual(['vitest'])
  })
})

describe('missingPackages', () => {
  it('skips packages declared in any dependency field', async () => {
    await writeFiles(cwd, {
      'package.json': JSON.stringify({
        dependencies: { clsx: '^2.0.0' },
        devDependencies: { vitest: '^5.0.0' },
      }),
    })
    expect(await missingPackages(cwd, ['clsx', 'vitest', 'tailwind-variants'])).toEqual([
      'tailwind-variants',
    ])
  })

  it('returns every package when there is no package.json', async () => {
    expect(await missingPackages(cwd, ['clsx'])).toEqual(['clsx'])
  })
})

describe('detectPackageManager', () => {
  it('uses the lockfile and defaults to npm', async () => {
    expect(await detectPackageManager(cwd)).toBe('npm')
    await writeFiles(cwd, { 'pnpm-lock.yaml': '' })
    expect(await detectPackageManager(cwd)).toBe('pnpm')
  })
})

describe('installCommand', () => {
  it('builds the add command for each package manager', () => {
    expect(installCommand('npm', ['clsx'], false)).toEqual({
      command: 'npm',
      args: ['install', 'clsx'],
    })
    expect(installCommand('pnpm', ['vitest'], true)).toEqual({
      command: 'pnpm',
      args: ['add', '-D', 'vitest'],
    })
  })
})
