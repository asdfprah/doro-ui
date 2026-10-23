import { describe, expect, it } from 'vitest'
import { extractThemeVariables, parseStylesheet } from '../../src/theme/stylesheet.ts'
import { applyDarkMode } from '../../src/transform.ts'

const THEME = `@custom-variant dark (&:where(.dark, .dark *));
@import 'tailwindcss';

@theme inline {
  --color-primary: var(--primary);
}

/* brand */
:root {
  --primary: #0085ff;
  --background: white;
}

.dark {
  --background: black;
}
`

describe('parseStylesheet', () => {
  it('parses nested blocks and declarations, skipping comments and block-less at-rules', () => {
    const nodes = parseStylesheet('@media (x) { .a { color: red; --b: var(--c, 1) } }/* note */')
    expect(nodes).toEqual([
      {
        kind: 'block',
        prelude: '@media (x)',
        children: [
          {
            kind: 'block',
            prelude: '.a',
            children: [
              { kind: 'declaration', property: 'color', value: 'red' },
              { kind: 'declaration', property: '--b', value: 'var(--c, 1)' },
            ],
          },
        ],
      },
    ])
  })

  it('rejects unbalanced braces', () => {
    expect(() => parseStylesheet('.a { color: red;')).toThrow('Missing "}"')
    expect(() => parseStylesheet('}')).toThrow('Unexpected "}"')
  })
})

describe('extractThemeVariables', () => {
  it.each(['class', 'media', 'both'] as const)(
    'reads @theme, light and dark values for the %s strategy',
    (mode) => {
      const { theme, light, dark } = extractThemeVariables(applyDarkMode(THEME, mode))
      expect(theme.get('--color-primary')).toBe('var(--primary)')
      expect(light.get('--background')).toBe('white')
      expect(dark.get('--background')).toBe('black')
      expect(dark.get('--primary')).toBe('#0085ff')
    },
  )
})
