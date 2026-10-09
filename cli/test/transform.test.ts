import { describe, expect, it } from 'vitest'
import { applyDarkMode, rewriteImports, targetPath, transformFile } from '../src/transform.ts'
import { defaultConfig } from './helpers.ts'

const config = defaultConfig()

const THEME = `@custom-variant dark (&:where(.dark, .dark *));

:root {
  --primary: blue;
}

.dark {
  --primary: navy;
}
`

describe('applyDarkMode', () => {
  it('keeps the registry theme for the class strategy', () => {
    expect(applyDarkMode(THEME, 'class')).toBe(THEME)
  })

  it('moves the dark tokens to a prefers-color-scheme query for the media strategy', () => {
    expect(applyDarkMode(THEME, 'media'))
      .toBe(`@custom-variant dark (@media (prefers-color-scheme: dark));

:root {
  --primary: blue;
}

@media (prefers-color-scheme: dark) {
  :root {
    --primary: navy;
  }
}
`)
  })

  it('follows the system and keeps .dark and .light overrides for the both strategy', () => {
    const css = applyDarkMode(THEME, 'both')
    expect(css).toContain('&:where(.dark, .dark *) {\n    @slot;')
    expect(css).toContain('&:where(:not(.light, .light *)) {\n      @slot;')
    expect(css).toContain(
      '@media (prefers-color-scheme: dark) {\n  :root:not(.light) {\n    --primary: navy;\n  }\n}\n',
    )
    expect(css).toContain('.dark {\n  --primary: navy;\n}\n')
  })

  it('fails when the theme lacks the expected structure', () => {
    expect(() => applyDarkMode(':root {}\n', 'media')).toThrow('class dark variant')
  })
})

describe('transformFile', () => {
  it('applies the dark mode to the theme and rewrites imports elsewhere', () => {
    const media = { ...config, darkMode: 'media' as const }
    expect(transformFile('theme.css', THEME, media)).toContain('prefers-color-scheme')
    expect(transformFile('lib/x.ts', "import '@doro/lib/cn'", media)).toBe("import '@/lib/cn'")
  })
})

describe('targetPath', () => {
  it('maps each registry folder to its configured path', () => {
    expect(targetPath('components/Button/Button.vue', config)).toBe(
      'src/components/ui/Button/Button.vue',
    )
    expect(targetPath('composables/useToggle.ts', config)).toBe('src/composables/useToggle.ts')
    expect(targetPath('lib/cn.ts', config)).toBe('src/lib/cn.ts')
    expect(targetPath('theme.css', config)).toBe('src/assets/doro-theme.css')
  })

  it('rejects files outside the known folders', () => {
    expect(() => targetPath('other/file.ts', config)).toThrow()
    expect(() => targetPath('lib', config)).toThrow()
  })
})

describe('rewriteImports', () => {
  it('replaces internal imports with the project aliases', () => {
    const source = [
      "import { cn } from '@doro/lib/cn'",
      'import Button from "@doro/components/Button/Button.vue"',
      "import { useToggle } from '@doro/composables'",
    ].join('\n')
    expect(rewriteImports(source, config)).toBe(
      [
        "import { cn } from '@/lib/cn'",
        'import Button from "@/components/ui/Button/Button.vue"',
        "import { useToggle } from '@/composables'",
      ].join('\n'),
    )
  })

  it('leaves other imports untouched', () => {
    const source =
      "import { ref } from 'vue'\nimport x from '@doro/other/x'\nimport y from '@doro/libs'"
    expect(rewriteImports(source, config)).toBe(source)
  })
})
