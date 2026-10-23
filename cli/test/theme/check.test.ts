import { mkdir, symlink } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { checkTheme, contrastPairs } from '../../src/theme/check.ts'
import { readTailwindPalette } from '../../src/theme/palette.ts'
import { tempDir } from '../helpers.ts'

const PALETTE = new Map([
  ['--color-white', '#fff'],
  ['--color-slate-900', '#0f172a'],
])

const THEME = `@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground, oklch(from var(--primary) clamp(0, (0.58 - l) * 1000, 1) 0 0));
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
}

:root {
  --primary: #1d4ed8;
  --warning: #facc15;
  --warning-foreground: #ffffff;
  --background: var(--color-white);
  --foreground: var(--color-slate-900);
}

.dark {
  --background: var(--color-slate-900);
  --foreground: var(--missing);
}
`

describe('contrastPairs', () => {
  it('pairs every -foreground token with its base and adds the surface pairs', () => {
    const theme = new Map([
      ['--color-primary', ''],
      ['--color-primary-foreground', ''],
      ['--color-orphan-foreground', ''],
      ['--color-foreground', ''],
      ['--color-background', ''],
    ])
    expect(contrastPairs(theme)).toEqual([
      ['--color-primary-foreground', '--color-primary'],
      ['--color-foreground', '--color-background'],
    ])
  })
})

describe('checkTheme', () => {
  it('checks each pair in both modes and reports unresolved values', () => {
    const { results, errors } = checkTheme(THEME, PALETTE)
    const summary = results.map((r) => `${r.mode} ${r.foreground} ${r.passes ? 'ok' : 'fail'}`)
    expect(summary).toEqual([
      'light --color-primary-foreground ok',
      'light --color-warning-foreground fail',
      'light --color-foreground ok',
      'dark --color-primary-foreground ok',
      'dark --color-warning-foreground fail',
    ])
    expect(errors).toEqual([
      {
        mode: 'dark',
        foreground: '--color-foreground',
        background: '--color-background',
        error: 'Undefined variable --missing',
      },
    ])
  })
})

describe('readTailwindPalette', () => {
  it('reads the palette of the project Tailwind installation', async () => {
    const cwd = await tempDir('palette')
    await mkdir(join(cwd, 'node_modules'))
    const tailwind = fileURLToPath(new URL('../../../node_modules/tailwindcss', import.meta.url))
    await symlink(tailwind, join(cwd, 'node_modules/tailwindcss'))
    const palette = await readTailwindPalette(cwd)
    expect(palette.get('--color-blue-600')).toMatch(/^oklch\(/)
  })

  it('fails when Tailwind is not installed', async () => {
    await expect(readTailwindPalette(await tempDir('palette'))).rejects.toThrow(
      'Tailwind CSS v4 is not installed',
    )
  })
})
