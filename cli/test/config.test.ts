import { describe, expect, it } from 'vitest'
import { buildConfig, DEFAULT_ANSWERS, readConfig, toAlias, writeConfig } from '../src/config.ts'
import { tempDir } from './helpers.ts'

describe('toAlias', () => {
  it('maps folders inside the source folder to the alias', () => {
    expect(toAlias('src/components/ui', 'src', '@')).toBe('@/components/ui')
    expect(toAlias('./app/lib/', 'app', '~')).toBe('~/lib')
    expect(toAlias('src', 'src', '@')).toBe('@')
  })

  it('rejects folders outside the source folder', () => {
    expect(() => toAlias('lib', 'src', '@')).toThrow('must be inside "src"')
    expect(() => toAlias('srcs/lib', 'src', '@')).toThrow()
  })
})

describe('buildConfig', () => {
  it('derives paths and aliases from the answers', () => {
    expect(buildConfig(DEFAULT_ANSWERS)).toEqual({
      paths: { components: 'src/components/ui', composables: 'src/composables', lib: 'src/lib' },
      aliases: { components: '@/components/ui', composables: '@/composables', lib: '@/lib' },
      css: 'src/assets/doro-theme.css',
    })
  })
})

describe('readConfig / writeConfig', () => {
  it('returns null when the project is not initialized and round-trips the config', async () => {
    const cwd = await tempDir('config')
    expect(await readConfig(cwd)).toBeNull()
    const config = buildConfig(DEFAULT_ANSWERS)
    await writeConfig(cwd, config)
    expect(await readConfig(cwd)).toEqual(config)
  })
})
