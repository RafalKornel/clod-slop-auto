import { defineConfig } from 'vite'

/** Bundles the headless entry into one file that plain `node` runs. */
export default defineConfig({
  publicDir: false,
  build: {
    ssr: 'src/headless/node/main.ts',
    outDir: 'dist-headless',
    target: 'node24',
  },
})
