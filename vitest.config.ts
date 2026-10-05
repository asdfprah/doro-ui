import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@doro': fileURLToPath(new URL('./registry', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['registry/**/*.test.ts', 'eslint-rules/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['registry/**/*.{ts,vue}', 'eslint-rules/**/*.js'],
      exclude: ['**/*.test.ts'],
    },
  },
})
