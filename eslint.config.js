import js from '@eslint/js'
import prettier from 'eslint-config-prettier/flat'
import { defineConfig } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import vue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import jsdocOnlyComments from './eslint-rules/jsdoc-only-comments.js'

export default defineConfig(
  {
    ignores: [
      'node_modules/**',
      'coverage/**',
      'dist/**',
      'docs/.vitepress/cache/**',
      'docs/.vitepress/dist/**',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  vue.configs['flat/recommended'],
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] },
    },
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    files: ['**/*.{js,ts,vue}'],
    plugins: {
      jsdoc,
      local: { rules: { 'jsdoc-only-comments': jsdocOnlyComments } },
    },
    settings: { jsdoc: { mode: 'typescript' } },
    rules: {
      ...jsdoc.configs['flat/recommended-error'].rules,
      'jsdoc/require-jsdoc': [
        'error',
        {
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
          },
          contexts: [
            'VariableDeclarator > ArrowFunctionExpression',
            'VariableDeclarator > FunctionExpression',
            'Property > FunctionExpression',
          ],
        },
      ],
      'jsdoc/require-description': 'error',
      'jsdoc/require-param-type': 'error',
      'jsdoc/require-returns': ['error', { forceRequireReturn: true, forceReturnsWithAsync: true }],
      'jsdoc/require-returns-type': 'error',
      'jsdoc/no-types': 'off',
      'jsdoc/no-undefined-types': 'off',
      'local/jsdoc-only-comments': 'error',
    },
  },
  prettier,
)
