import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const componentProject = {
  plugins: [vue()],
  resolve: {
    alias: {
      '@doro': fileURLToPath(new URL('./registry', import.meta.url)),
    },
  },
}

export default defineConfig({
  test: {
    projects: [
      {
        ...componentProject,
        test: {
          name: 'registry',
          environment: 'happy-dom',
          include: ['registry/**/*.test.ts'],
        },
      },
      {
        ...componentProject,
        test: {
          name: 'integration',
          environment: 'happy-dom',
          include: ['test/integration/**/*.test.ts'],
        },
      },
      {
        ...componentProject,
        test: {
          name: 'ssr',
          environment: 'node',
          include: ['test/ssr/**/*.test.ts'],
        },
      },
      {
        resolve: componentProject.resolve,
        test: {
          name: 'node',
          environment: 'node',
          include: ['cli/test/**/*.test.ts', 'eslint-rules/**/*.test.ts', 'test/*.test.ts'],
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
