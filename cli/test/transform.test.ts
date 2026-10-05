import { describe, expect, it } from 'vitest'
import { rewriteImports, targetPath } from '../src/transform.ts'
import { defaultConfig } from './helpers.ts'

const config = defaultConfig()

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
