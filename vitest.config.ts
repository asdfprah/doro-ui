import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [vue()],
        resolve: {
          alias: {
            '@doro': fileURLToPath(new URL('./registry', import.meta.url)),
          },
        },
        test: {
          name: 'registry',
          environment: 'happy-dom',
          include: ['registry/**/*.test.ts'],
        },
      },
      {
        test: {
          name: 'node',
          environment: 'node',
          include: ['cli/test/**/*.test.ts', 'eslint-rules/**/*.test.ts', 'test/**/*.test.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['registry/**/*.{ts,vue}', 'eslint-rules/**/*.js', 'cli/src/**/*.ts'],
      exclude: ['**/*.test.ts'],
    },
  },
})
