import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Components keep their JSX in .js files, which Vite does not parse as JSX by default. tsx reads both kinds.
  // The jsx setting replaces tsconfig.json's 'preserve', which is meant for Next.js.
  oxc: {
    include: /\.[jt]sx?$/,
    exclude: /node_modules/,
    lang: 'tsx',
    jsx: { runtime: 'automatic' },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',
      include: ['lib/**'],
      exclude: ['node_modules/**', 'tests/**'],
    },
  },
})
