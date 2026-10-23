import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { extractThemeVariables } from '../cli/src/theme/stylesheet.ts'
import {
  evaluateTheme,
  hexOf,
  overridesCss,
  paletteHues,
  readDraft,
  toHex,
} from '../docs/.vitepress/theme/theme-editor'

const theme = readFileSync(new URL('../registry/theme.css', import.meta.url), 'utf8')
const palette = extractThemeVariables(
  readFileSync(createRequire(import.meta.url).resolve('tailwindcss/theme.css'), 'utf8'),
).theme

describe('theme editor', () => {
  it('reads the editable values of the registry theme', () => {
    const draft = readDraft(theme)
    expect(draft.roles.primary).toBe('var(--color-blue-600)')
    expect(draft.status).toEqual({ danger: 'red', success: 'green' })
    expect(draft.light.background).toBe('var(--color-white)')
    expect(draft.dark.background).toBe('var(--color-slate-950)')
  })

  it('writes only the values that changed', () => {
    const defaults = readDraft(theme)
    expect(overridesCss(defaults, defaults)).toBe('')
    const draft = structuredClone(defaults)
    draft.roles.primary = '#4f46e5'
    draft.status.danger = 'rose'
    draft.dark.border = 'var(--color-slate-700)'
    const css = overridesCss(draft, defaults)
    expect(css).toContain(':root {\n  --primary: #4f46e5;')
    expect(css).toContain('--danger-50: var(--color-rose-50);')
    expect(css).toContain('--danger-950: var(--color-rose-950);')
    expect(css).toContain('.dark {\n  --border: var(--color-slate-700);\n}')
    expect(css).not.toContain('--secondary')
  })

  it('passes every check with the default theme', () => {
    const { results, errors } = evaluateTheme(theme, palette)
    expect(errors).toEqual([])
    expect(results.filter((result) => !result.passes)).toEqual([])
    expect(results.some((result) => result.foreground === '--color-input')).toBe(true)
  })

  it('reports colors that are too light for their text', () => {
    const defaults = readDraft(theme)
    const draft = structuredClone(defaults)
    draft.light.input = 'var(--color-slate-200)'
    const { results } = evaluateTheme(`${theme}\n${overridesCss(draft, defaults)}`, palette)
    const input = results.find(
      (result) => result.mode === 'light' && result.foreground === '--color-input',
    )
    expect(input?.passes).toBe(false)
    expect(input?.minimum).toBe(3)
  })

  it('converts colors to hexadecimal', () => {
    expect(toHex({ l: 1, c: 0, h: 0, alpha: 1 })).toBe('#ffffff')
    expect(hexOf('#2563eb', new Map())).toBe('#2563eb')
    expect(hexOf('var(--missing)', new Map())).toBeNull()
  })

  it('lists the Tailwind hues', () => {
    expect(paletteHues(palette)).toEqual(expect.arrayContaining(['red', 'rose', 'slate']))
  })
})
