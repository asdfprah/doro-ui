import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('joins strings, arrays and conditional objects', () => {
    expect(cn('flex', ['items-center'], { hidden: false, 'gap-2': true })).toBe(
      'flex items-center gap-2',
    )
  })

  it('keeps the last conflicting Tailwind utility', () => {
    expect(cn('px-2 bg-primary', 'px-4')).toBe('bg-primary px-4')
  })

  it('ignores empty values', () => {
    expect(cn(undefined, null, false, '')).toBe('')
  })
})
