import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { compareItem, isInstalled } from '../src/compare.ts'
import { copyItems } from '../src/install.ts'
import { getItem, resolveItems, type Registry } from '../src/registry.ts'
import { createFixtureRegistry, defaultConfig, tempDir } from './helpers.ts'

const config = defaultConfig()
let registryDir: string
let registry: Registry
let cwd: string

beforeEach(async () => {
  ;({ registryDir, registry } = await createFixtureRegistry())
  cwd = await tempDir('project')
})

describe('compareItem', () => {
  it('reports missing, identical and changed files', async () => {
    const badge = getItem(registry, 'badge')
    expect(await compareItem(badge, cwd, registryDir, config)).toEqual([
      { target: 'src/components/ui/Badge/Badge.vue', status: 'missing', patch: '' },
    ])

    await copyItems(resolveItems(registry, ['badge']), {
      cwd,
      registryDir,
      config,
      overwrite: false,
      withTests: false,
    })
    expect((await compareItem(badge, cwd, registryDir, config))[0]?.status).toBe('same')

    await writeFile(join(cwd, 'src/components/ui/Badge/Badge.vue'), '<template />\n')
    const [changed] = await compareItem(badge, cwd, registryDir, config)
    expect(changed?.status).toBe('changed')
    expect(changed?.patch).toContain('-<template />')
    expect(changed?.patch).toContain("+import { cn } from '@/lib/cn'")
  })
})

describe('isInstalled', () => {
  it('is true once a non-test file of the item exists', async () => {
    const cn = getItem(registry, 'cn')
    expect(await isInstalled(cn, cwd, config)).toBe(false)
    await copyItems([cn], { cwd, registryDir, config, overwrite: false, withTests: false })
    expect(await isInstalled(cn, cwd, config)).toBe(true)
  })
})
