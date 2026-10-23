import { RuleTester } from 'eslint'
import vueParser from 'vue-eslint-parser'
import { describe, it } from 'vitest'
import rule from './jsdoc-only-comments.js'

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
})

tester.run('jsdoc-only-comments', rule, {
  valid: [
    '/**\n * Adds one.\n * @param {number} n Value.\n * @returns {number} Result.\n */\nexport const inc = (n) => n + 1',
    '// eslint-disable-next-line no-console\nconsole.log(1)',
    '/* eslint-disable no-console */\nconsole.log(1)',
    '/// <reference types="vite/client" />\nexport {}',
    '// @ts-expect-error\nconst a = b',
    '#!/usr/bin/env node\nexport {}',
    'export const a = 1 /* @vue-ignore */',
    {
      code: '<template><div /></template>\n<script>\n/** Component. */\nexport default {}\n</script>',
      languageOptions: { parser: vueParser },
    },
  ],
  invalid: [
    { code: '// explains a bug\nconst a = 1', errors: [{ messageId: 'script' }] },
    { code: '/* explains a bug */\nconst a = 1', errors: [{ messageId: 'script' }] },
    { code: 'const a = 1 // trailing note', errors: [{ messageId: 'script' }] },
    {
      code: '<template><div><!-- note --></div></template>\n<script>\nexport default {}\n</script>',
      languageOptions: { parser: vueParser },
      errors: [{ messageId: 'template' }],
    },
  ],
})
