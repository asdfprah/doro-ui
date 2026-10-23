import { describe, expect, it } from 'vitest'
import {
  buildConfig,
  DEFAULT_ANSWERS,
  isDarkMode,
  readConfig,
  toAlias,
  writeConfig,
  type DoroConfig,
} from '../src/config.ts'
import { tempDir, writeFiles } from './helpers.ts'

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
      darkMode: 'both',
    })
  })
})

describe('readConfig / writeConfig', () => {
  it('returns null when the project is not initialized and round-trips the config', async () => {
    const cwd = await tempDir('config')
    expect(await readConfig(cwd)).toBeNull()
    const config = buildConfig({ ...DEFAULT_ANSWERS, darkMode: 'media' })
    await writeConfig(cwd, config)
    expect(await readConfig(cwd)).toEqual(config)
  })

  it('fills darkMode in configs created before the option existed', async () => {
    const cwd = await tempDir('config')
    const legacy: Partial<DoroConfig> = buildConfig(DEFAULT_ANSWERS)
    delete legacy.darkMode
    await writeFiles(cwd, { 'doro.json': JSON.stringify(legacy) })
    expect((await readConfig(cwd))?.darkMode).toBe('both')
  })

  it('rejects unsupported dark modes', async () => {
    const cwd = await tempDir('config')
    await writeFiles(cwd, {
      'doro.json': JSON.stringify({ ...buildConfig(DEFAULT_ANSWERS), darkMode: 'auto' }),
    })
    await expect(readConfig(cwd)).rejects.toThrow('Invalid darkMode "auto"')
  })
})

describe('isDarkMode', () => {
  it('accepts only the supported strategies', () => {
    expect(['class', 'media', 'both'].every(isDarkMode)).toBe(true)
    expect(isDarkMode('auto')).toBe(false)
    expect(isDarkMode(undefined)).toBe(false)
  })
})
